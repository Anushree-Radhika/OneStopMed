import base64
import hashlib
import hmac
import json
import os
import time
from pathlib import Path

import psycopg
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

from advisory import ask_advisory

BACKEND_DIR = Path(__file__).resolve().parent
JWT_SECRET = os.getenv("CUSTOMER_JWT_SECRET", "change-this-customer-secret-at-least-32-chars")
COOKIE_NAME = "customer_token"


def database_url():
    env_file = BACKEND_DIR / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            if line.startswith("DATABASE_URL="):
                return line.split("=", 1)[1].strip()
    url = os.getenv("DATABASE_URL")
    if url:
        return url
    raise RuntimeError("DATABASE_URL is not configured")


def connection():
    return psycopg.connect(database_url())


def hash_password(password: str) -> str:
    salt = os.urandom(16).hex()
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, encoded: str) -> bool:
    salt, digest = encoded.split("$", 1)
    candidate = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return hmac.compare_digest(candidate, digest)


def sign(claims: dict) -> str:
    header = base64.urlsafe_b64encode(
        json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode()
    ).decode().rstrip("=")
    payload = base64.urlsafe_b64encode(
        json.dumps(claims, separators=(",", ":")).encode()
    ).decode().rstrip("=")
    signing_input = f"{header}.{payload}"
    signature = base64.urlsafe_b64encode(
        hmac.new(JWT_SECRET.encode(), signing_input.encode(), hashlib.sha256).digest()
    ).decode().rstrip("=")
    return f"{signing_input}.{signature}"


def verify(token: str):
    try:
        header, payload, signature = token.split(".")
        header_claims = json.loads(base64.urlsafe_b64decode(header + "=" * (-len(header) % 4)))
        if header_claims.get("alg") != "HS256":
            return None
        expected = base64.urlsafe_b64encode(
            hmac.new(JWT_SECRET.encode(), f"{header}.{payload}".encode(), hashlib.sha256).digest()
        ).decode().rstrip("=")
        if not hmac.compare_digest(signature, expected):
            return None
        claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        return claims if claims.get("exp", 0) >= int(time.time()) else None
    except Exception:
        return None


app = FastAPI(title="OneStopMed Customer API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


_tables_ensured = False


@app.on_event("startup")
def ensure_account_tables():
    global _tables_ensured
    if _tables_ensured:
        return
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS cart_items (
                id BIGSERIAL PRIMARY KEY,
                customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
                medicine_id BIGINT NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
                quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
                UNIQUE (customer_id, medicine_id)
            );
            CREATE TABLE IF NOT EXISTS wishlist_items (
                id BIGSERIAL PRIMARY KEY,
                customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
                medicine_id BIGINT REFERENCES medicines(id) ON DELETE CASCADE,
                medicine_name TEXT,
                UNIQUE (customer_id, medicine_id)
            );
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address TEXT NOT NULL DEFAULT '';
            """
        )
    _tables_ensured = True


@app.get("/", include_in_schema=False)
def root():
    return RedirectResponse("http://localhost:3000/", status_code=307)


class SignUpRequest(BaseModel):
    firstName: str
    lastName: str
    email: str
    phone: str = ""
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ReviewRequest(BaseModel):
    medicine_id: int
    rating: int
    title: str = ""
    comment: str = ""


class OrderItemRequest(BaseModel):
    medicine_id: int
    quantity: int = 1
    unit_price: float = 0


class CustomerOrderRequest(BaseModel):
    items: list[OrderItemRequest]
    shipping_address: str = ""


@app.post("/api/orders", status_code=201)
def create_customer_order(payload: CustomerOrderRequest, request: Request):
    ensure_account_tables()
    claims = authenticated(request)
    if not payload.items:
        raise HTTPException(status_code=400, detail="Order items are required")
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "SELECT id, first_name, last_name, email, phone FROM customers WHERE lower(email)=%s",
            (claims["sub"],),
        )
        customer = cur.fetchone()
        if not customer:
            raise HTTPException(status_code=401, detail="Customer not found")
        cur.execute(
            """INSERT INTO orders
               (customer_id, customer_name, customer_phone, customer_email, shipping_address, status, source)
               VALUES (%s,%s,%s,%s,%s,'New','Customer') RETURNING id""",
            (
                customer[0],
                f"{customer[1]} {customer[2]}".strip(),
                customer[4] or "",
                customer[3],
                payload.shipping_address.strip(),
            ),
        )
        order_id = cur.fetchone()[0]
        for item in payload.items:
            cur.execute("SELECT product_name FROM medicines WHERE id=%s", (item.medicine_id,))
            medicine = cur.fetchone()
            if not medicine:
                raise HTTPException(status_code=404, detail=f"Medicine {item.medicine_id} not found")
            cur.execute(
                """INSERT INTO order_items
                   (order_id, medicine_id, product_name, quantity, unit_price)
                   VALUES (%s,%s,%s,%s,%s)""",
                (order_id, item.medicine_id, medicine[0], item.quantity, item.unit_price),
            )
        cur.execute("DELETE FROM cart_items WHERE customer_id=%s", (customer[0],))
    return {"id": order_id, "status": "New"}


@app.post("/signup", status_code=201)
def signup(payload: SignUpRequest, response: Response):
    email = payload.email.strip().lower()
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """INSERT INTO customers (first_name, last_name, email, phone, password_hash)
               VALUES (%s,%s,%s,%s,%s) RETURNING id, first_name, last_name, email, phone""",
            (payload.firstName.strip(), payload.lastName.strip(), email, payload.phone.strip(), hash_password(payload.password)),
        )
        user = cur.fetchone()
    if not user:
        raise HTTPException(status_code=409, detail="Unable to create account")
    set_session(response, email)
    return {"id": user[0], "firstName": user[1], "lastName": user[2], "email": user[3], "phone": user[4] or ""}


@app.post("/login")
def login(payload: LoginRequest, response: Response):
    email = payload.email.strip().lower()
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "SELECT id, first_name, last_name, email, phone, password_hash FROM customers WHERE lower(email)=%s",
            (email,),
        )
        user = cur.fetchone()
    if not user or not verify_password(payload.password, user[5]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    set_session(response, email)
    return {"id": user[0], "firstName": user[1], "lastName": user[2], "email": user[3], "phone": user[4] or ""}


def set_session(response: Response, email: str):
    claims = {"sub": email, "role": "customer", "exp": int(time.time()) + 86400}
    response.set_cookie(COOKIE_NAME, sign(claims), httponly=True, samesite="lax", max_age=86400, path="/")


def authenticated(request: Request):
    claims = verify(request.cookies.get(COOKIE_NAME, ""))
    if not claims or claims.get("role") != "customer":
        raise HTTPException(status_code=401, detail="Not authenticated")
    return claims


@app.get("/api/auth/me")
def me(request: Request):
    claims = authenticated(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "SELECT id, first_name, last_name, email, phone FROM customers WHERE lower(email)=%s",
            (claims["sub"],),
        )
        user = cur.fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="Account no longer exists")
    return {"id": user[0], "firstName": user[1], "lastName": user[2], "email": user[3], "phone": user[4] or ""}


@app.post("/api/auth/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


def current_customer_id(request: Request):
    claims = authenticated(request)
    with connection() as con, con.cursor() as cur:
        cur.execute("SELECT id FROM customers WHERE lower(email)=%s", (claims["sub"],))
        customer = cur.fetchone()
    if not customer:
        raise HTTPException(status_code=401, detail="Account no longer exists")
    return customer[0]


@app.get("/api/cart")
def get_cart(request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            SELECT m.id, m.product_name, m.manufacturer, m.sub_category, m.price,
                   m.image_url, c.quantity
            FROM cart_items c
            JOIN medicines m ON m.id=c.medicine_id
            WHERE c.customer_id=%s
            ORDER BY c.id
            """,
            (customer_id,),
        )
        rows = cur.fetchall()
    return [
        {
            "id": row[0],
            "name": row[1],
            "manufacturer": row[2] or "",
            "subCategory": row[3] or "",
            "price": float(row[4] or 0),
            "imageUrl": row[5] or "",
            "quantity": row[6],
        }
        for row in rows
    ]


@app.put("/api/cart/{medicine_id}")
def put_cart_item(medicine_id: int, payload: dict, request: Request):
    quantity = max(1, int(payload.get("quantity", 1)))
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            INSERT INTO cart_items (customer_id, medicine_id, quantity)
            VALUES (%s,%s,%s)
            ON CONFLICT (customer_id, medicine_id)
            DO UPDATE SET quantity=EXCLUDED.quantity
            """,
            (customer_id, medicine_id, quantity),
        )
    return {"ok": True}


@app.delete("/api/cart/{medicine_id}")
def delete_cart_item(medicine_id: int, request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "DELETE FROM cart_items WHERE customer_id=%s AND medicine_id=%s",
            (customer_id, medicine_id),
        )
    return {"ok": True}


@app.get("/api/wishlist")
def get_wishlist(request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            SELECT COALESCE(w.medicine_id, 0), COALESCE(m.product_name, w.medicine_name, ''),
                   COALESCE(m.price, 0), COALESCE(m.image_url, '')
            FROM wishlist_items w
            LEFT JOIN medicines m ON m.id=w.medicine_id
            WHERE w.customer_id=%s
            ORDER BY w.id
            """,
            (customer_id,),
        )
        rows = cur.fetchall()
    return [
        {"id": row[0], "name": row[1], "price": float(row[2]), "image": row[3]}
        for row in rows
    ]


@app.post("/api/wishlist")
def put_named_wishlist_item(payload: dict, request: Request):
    customer_id = current_customer_id(request)
    medicine_name = str(payload.get("name", "")).strip()
    if not medicine_name:
        raise HTTPException(status_code=400, detail="Medicine name is required")
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "SELECT id FROM medicines WHERE lower(product_name)=lower(%s) LIMIT 1",
            (medicine_name,),
        )
        medicine = cur.fetchone()
        if medicine:
            cur.execute(
                """
                INSERT INTO wishlist_items (customer_id, medicine_id)
                VALUES (%s,%s)
                ON CONFLICT (customer_id, medicine_id) DO NOTHING
                """,
                (customer_id, medicine[0]),
            )
        else:
            cur.execute(
                """
                INSERT INTO wishlist_items (customer_id, medicine_name)
                SELECT %s,%s
                WHERE NOT EXISTS (
                    SELECT 1 FROM wishlist_items
                    WHERE customer_id=%s AND medicine_name=%s
                )
                """,
                (customer_id, medicine_name, customer_id, medicine_name),
            )
    return {"ok": True}


@app.put("/api/wishlist/{medicine_id}")
def put_wishlist_item(medicine_id: int, request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            INSERT INTO wishlist_items (customer_id, medicine_id)
            VALUES (%s,%s)
            ON CONFLICT (customer_id, medicine_id) DO NOTHING
            """,
            (customer_id, medicine_id),
        )
    return {"ok": True}


@app.delete("/api/wishlist/{medicine_id}")
def delete_wishlist_item(medicine_id: int, request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "DELETE FROM wishlist_items WHERE customer_id=%s AND medicine_id=%s",
            (customer_id, medicine_id),
        )
    return {"ok": True}


@app.delete("/api/wishlist/name/{medicine_name}")
def delete_named_wishlist_item(medicine_name: str, request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            DELETE FROM wishlist_items
            WHERE customer_id=%s
              AND (
                  lower(medicine_name)=lower(%s)
                  OR medicine_id IN (
                      SELECT id FROM medicines WHERE lower(product_name)=lower(%s)
                  )
              )
            """,
            (customer_id, medicine_name, medicine_name),
        )
    return {"ok": True}


@app.get("/api/orders")
def get_orders(request: Request):
    ensure_account_tables()
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            SELECT o.id, o.status, o.created_at, o.shipping_address,
                   COALESCE(json_agg(json_build_object(
                       'medicineId', oi.medicine_id,
                       'name', oi.product_name,
                       'quantity', oi.quantity,
                       'unitPrice', oi.unit_price
                   ) ORDER BY oi.id), '[]'::json)
            FROM orders o
            LEFT JOIN order_items oi ON oi.order_id=o.id
            WHERE o.customer_id=%s
            GROUP BY o.id
            ORDER BY o.created_at DESC
            """,
            (customer_id,),
        )
        rows = cur.fetchall()
    return [
        {
            "id": row[0],
            "status": row[1],
            "createdAt": row[2].isoformat(),
            "shippingAddress": row[3] or "",
            "items": row[4],
        }
        for row in rows
    ]


@app.post("/api/orders/{order_id}/cancel")
def cancel_order(order_id: int, request: Request):
    customer_id = current_customer_id(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            "SELECT status FROM orders WHERE id=%s AND customer_id=%s",
            (order_id, customer_id),
        )
        row = cur.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Order not found")
        if row[0].strip().lower() in ("delivered", "cancelled", "canceled"):
            raise HTTPException(status_code=400, detail="Order cannot be cancelled")
        cur.execute(
            "UPDATE orders SET status='Cancelled' WHERE id=%s AND customer_id=%s",
            (order_id, customer_id),
        )
    return {"id": order_id, "status": "Cancelled"}


@app.get("/api/medicines/{medicine_id}/reviews")
def medicine_reviews(medicine_id: int):
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """
            SELECT r.id, r.rating, r.title, r.comment, r.created_at,
                   c.first_name, c.last_name
            FROM reviews r
            JOIN customers c ON c.id=r.customer_id
            WHERE r.medicine_id=%s
            ORDER BY r.created_at DESC
            """,
            (medicine_id,),
        )
        rows = cur.fetchall()
    reviews = [
        {
            "id": row[0],
            "rating": row[1],
            "title": row[2] or "",
            "comment": row[3] or "",
            "createdAt": row[4].isoformat(),
            "customerName": f"{row[5]} {row[6]}".strip(),
        }
        for row in rows
    ]
    average = sum(r["rating"] for r in reviews) / len(reviews) if reviews else 0
    return {"items": reviews, "average": average, "count": len(reviews)}


@app.post("/api/reviews", status_code=201)
def create_review(payload: ReviewRequest, request: Request):
    claims = authenticated(request)
    if payload.rating < 1 or payload.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    with connection() as con, con.cursor() as cur:
        cur.execute("SELECT id FROM customers WHERE lower(email)=%s", (claims["sub"],))
        customer = cur.fetchone()
        cur.execute("SELECT 1 FROM medicines WHERE id=%s", (payload.medicine_id,))
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Medicine not found")
        cur.execute(
            """
            INSERT INTO reviews (medicine_id, customer_id, rating, title, comment)
            VALUES (%s,%s,%s,%s,%s)
            ON CONFLICT (medicine_id, customer_id)
            DO UPDATE SET rating=EXCLUDED.rating, title=EXCLUDED.title,
                          comment=EXCLUDED.comment, created_at=NOW()
            RETURNING id
            """,
            (payload.medicine_id, customer[0], payload.rating, payload.title.strip(), payload.comment.strip()),
        )
        review_id = cur.fetchone()[0]
    return {"id": review_id}


@app.get("/api/medicines/options")
def medicine_options():
    with connection() as con, con.cursor() as cur:
        cur.execute("SELECT DISTINCT manufacturer FROM medicines WHERE manufacturer IS NOT NULL AND manufacturer<>'' ORDER BY manufacturer")
        manufacturers = [row[0] for row in cur.fetchall()]
        cur.execute("SELECT DISTINCT product_name FROM medicines WHERE product_name<>'' ORDER BY product_name LIMIT 1000")
        product_names = [row[0] for row in cur.fetchall()]
        cur.execute("SELECT DISTINCT sub_category FROM medicines WHERE sub_category IS NOT NULL AND sub_category<>'' ORDER BY sub_category LIMIT 500")
        sub_categories = [row[0] for row in cur.fetchall()]
    return {"manufacturers": manufacturers, "productNames": product_names, "subCategories": sub_categories}


@app.get("/api/medicines/latest")
def latest_medicine():
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """SELECT id, product_name, manufacturer, type, sub_category, price, image_url, in_stock
               FROM medicines ORDER BY id DESC LIMIT 1"""
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="No medicines found")
    return {
        "id": row[0],
        "productName": row[1],
        "manufacturer": row[2],
        "type": row[3],
        "subCategory": row[4],
        "price": float(row[5] or 0),
        "imageUrl": row[6],
        "inStock": bool(row[7]),
    }


@app.get("/api/medicines")
def medicines(page: int = 0, size: int = 12, search: str = ""):
    page = max(page, 0)
    size = min(max(size, 1), 100)
    term = f"%{search.strip()}%"
    with connection() as con, con.cursor() as cur:
        if search.strip():
            cur.execute(
                """SELECT COUNT(*) FROM medicines
                   WHERE product_name ILIKE %s OR manufacturer ILIKE %s
                      OR COALESCE(sub_category, '') ILIKE %s
                      OR COALESCE(composition, '') ILIKE %s""",
                (term, term, term, term),
            )
        else:
            cur.execute("SELECT COUNT(*) FROM medicines")
        total = cur.fetchone()[0]
        if search.strip():
            cur.execute(
                """SELECT id, product_name, manufacturer, type, sub_category, composition, price, image_url, in_stock
                   FROM medicines
                   WHERE product_name ILIKE %s OR manufacturer ILIKE %s
                      OR COALESCE(sub_category, '') ILIKE %s
                      OR COALESCE(composition, '') ILIKE %s
                   ORDER BY product_name LIMIT %s OFFSET %s""",
                (term, term, term, term, size, page * size),
            )
        else:
            cur.execute(
                """SELECT id, product_name, manufacturer, type, sub_category, composition, price, image_url, in_stock
                   FROM medicines ORDER BY id LIMIT %s OFFSET %s""",
                (size, page * size),
            )
        rows = cur.fetchall()
    content = [
        {
            "id": row[0],
            "productName": row[1],
            "manufacturer": row[2],
            "type": row[3],
            "subCategory": row[4],
            "composition": row[5],
            "price": float(row[6] or 0),
            "imageUrl": row[7],
            "inStock": bool(row[8]),
        }
        for row in rows
    ]
    return {"content": content, "totalPages": max(1, (total + size - 1) // size), "totalElements": total}


@app.get("/api/medicines/{medicine_id}")
def medicine(medicine_id: int):
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """SELECT id, product_name, manufacturer, type, sub_category, packsize, price,
                      composition, image_url, description, in_stock
               FROM medicines WHERE id=%s""",
            (medicine_id,),
        )
        row = cur.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Medicine not found")
    return {
        "id": row[0],
        "productName": row[1],
        "manufacturer": row[2],
        "type": row[3],
        "subCategory": row[4],
        "packSize": row[5],
        "price": float(row[6] or 0),
        "composition": row[7],
        "imageUrl": row[8],
        "description": row[9],
        "inStock": bool(row[10]),
    }


class AdvisoryRequest(BaseModel):
    question: str


@app.post("/api/advisory")
def health_advisory(payload: AdvisoryRequest, request: Request):
    authenticated(request)
    question = payload.question.strip()
    if len(question) < 3:
        raise HTTPException(status_code=400, detail="Please enter a health or medication question.")
    return ask_advisory(question)
