BEGIN;

-- Existing Neon schema is preserved. This migration adds fields required by
-- the customer application without renaming or dropping existing tables.

ALTER TABLE public.medicines
    ADD COLUMN IF NOT EXISTS category TEXT,
    ADD COLUMN IF NOT EXISTS manufacturer TEXT,
    ADD COLUMN IF NOT EXISTS sub_category TEXT,
    ADD COLUMN IF NOT EXISTS composition TEXT,
    ADD COLUMN IF NOT EXISTS image_url TEXT,
    ADD COLUMN IF NOT EXISTS type TEXT;

ALTER TABLE public.customers
    ADD COLUMN IF NOT EXISTS email VARCHAR(320),
    ADD COLUMN IF NOT EXISTS password_hash TEXT,
    ADD COLUMN IF NOT EXISTS first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);

CREATE UNIQUE INDEX IF NOT EXISTS customers_email_unique
    ON public.customers (lower(email))
    WHERE email IS NOT NULL;

ALTER TABLE public.call_sessions
    ADD COLUMN IF NOT EXISTS customer_id TEXT,
    ADD COLUMN IF NOT EXISTS content TEXT,
    ADD COLUMN IF NOT EXISTS language TEXT;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'call_sessions_customer_id_fkey'
          AND conrelid = 'public.call_sessions'::regclass
    ) THEN
        ALTER TABLE public.call_sessions
            ADD CONSTRAINT call_sessions_customer_id_fkey
            FOREIGN KEY (customer_id)
            REFERENCES public.customers(customer_id)
            ON DELETE SET NULL;
    END IF;
END $$;

ALTER TABLE public.order_items
    ADD COLUMN IF NOT EXISTS product_name TEXT,
    ADD COLUMN IF NOT EXISTS quantity INTEGER,
    ADD COLUMN IF NOT EXISTS line_total NUMERIC(12,2)
        GENERATED ALWAYS AS (COALESCE(quantity, requested_qty) * unit_price) STORED,
    ADD COLUMN IF NOT EXISTS call_session_id TEXT;

CREATE OR REPLACE FUNCTION public.sync_order_item_quantity()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.quantity IS NULL THEN
            NEW.quantity := NEW.requested_qty;
        ELSE
            NEW.requested_qty := NEW.quantity;
        END IF;
    ELSIF NEW.quantity IS DISTINCT FROM OLD.quantity THEN
        NEW.requested_qty := NEW.quantity;
    ELSIF NEW.requested_qty IS DISTINCT FROM OLD.requested_qty THEN
        NEW.quantity := NEW.requested_qty;
    END IF;

    IF NEW.quantity IS NULL THEN
        NEW.quantity := NEW.requested_qty;
    END IF;
    IF NEW.requested_qty IS NULL THEN
        NEW.requested_qty := NEW.quantity;
    END IF;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS sync_order_item_quantity ON public.order_items;
CREATE TRIGGER sync_order_item_quantity
BEFORE INSERT OR UPDATE ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.sync_order_item_quantity();

UPDATE public.order_items
SET quantity = requested_qty
WHERE quantity IS NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'order_items_call_session_id_fkey'
          AND conrelid = 'public.order_items'::regclass
    ) THEN
        ALTER TABLE public.order_items
            ADD CONSTRAINT order_items_call_session_id_fkey
            FOREIGN KEY (call_session_id)
            REFERENCES public.call_sessions(session_id)
            ON DELETE SET NULL;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.cart_items (
    id BIGSERIAL PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES public.customers(customer_id) ON DELETE CASCADE,
    medicine_id TEXT NOT NULL REFERENCES public.medicines(medicine_id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    UNIQUE (customer_id, medicine_id)
);

CREATE TABLE IF NOT EXISTS public.wishlist_items (
    id BIGSERIAL PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES public.customers(customer_id) ON DELETE CASCADE,
    medicine_id TEXT REFERENCES public.medicines(medicine_id) ON DELETE CASCADE,
    medicine_name TEXT,
    UNIQUE (customer_id, medicine_id)
);

CREATE TABLE IF NOT EXISTS public.reviews (
    id BIGSERIAL PRIMARY KEY,
    medicine_id TEXT NOT NULL REFERENCES public.medicines(medicine_id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL REFERENCES public.customers(customer_id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(200),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (medicine_id, customer_id)
);

COMMIT;
