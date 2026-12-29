import argparse
import csv
import os
from pathlib import Path

import psycopg


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CSV = Path(__file__).with_name("inventory.csv")
ENV_FILE = ROOT / "backend" / ".env"


def database_url() -> str:
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            if line.startswith("DATABASE_URL="):
                return line.split("=", 1)[1].strip()
    url = os.getenv("DATABASE_URL")
    if url:
        return url
    raise RuntimeError(f"DATABASE_URL is not configured and {ENV_FILE} was not found")


def csv_row_count(csv_path: Path) -> int:
    with csv_path.open(newline="", encoding="utf-8-sig") as source:
        return sum(1 for _ in csv.DictReader(source))


def load(csv_path: Path, replace: bool) -> int:
    if not csv_path.exists():
        raise FileNotFoundError(csv_path)

    expected_columns = {
        "product_name",
        "manufacturer",
        "type",
        "sub_category",
        "packsize",
        "price",
        "composition",
        "image_url",
        "description",
    }
    with csv_path.open(newline="", encoding="utf-8-sig") as source:
        reader = csv.DictReader(source)
        if set(reader.fieldnames or []) != expected_columns:
            raise ValueError(f"Unexpected CSV columns: {reader.fieldnames}")

    with psycopg.connect(database_url()) as connection, connection.cursor() as cursor:
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS medicines (
                id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                product_name TEXT NOT NULL,
                manufacturer TEXT,
                type TEXT,
                sub_category TEXT,
                packsize TEXT,
                price NUMERIC(10,2),
                composition TEXT,
                image_url TEXT,
                description TEXT,
                stock_quantity INTEGER NOT NULL DEFAULT 50,
                in_stock BOOLEAN GENERATED ALWAYS AS (stock_quantity > 0) STORED
            )
            """
        )
        if replace:
            cursor.execute("TRUNCATE TABLE medicines RESTART IDENTITY CASCADE")

        cursor.execute(
            """
            CREATE TEMP TABLE medicines_stage (
                product_name TEXT,
                manufacturer TEXT,
                type TEXT,
                sub_category TEXT,
                packsize TEXT,
                price TEXT,
                composition TEXT,
                image_url TEXT,
                description TEXT
            ) ON COMMIT DROP
            """
        )
        with csv_path.open("rb") as source:
            with cursor.copy(
                "COPY medicines_stage (product_name, manufacturer, type, sub_category, packsize, "
                "price, composition, image_url, description) FROM STDIN "
                "WITH (FORMAT CSV, HEADER TRUE, NULL 'null')"
            ) as copy:
                while chunk := source.read(1024 * 1024):
                    copy.write(chunk)

        cursor.execute(
            """
            INSERT INTO medicines (
                product_name, manufacturer, type, sub_category, packsize, price,
                composition, image_url, description
            )
            SELECT
                NULLIF(BTRIM(product_name), ''),
                NULLIF(BTRIM(manufacturer), ''),
                NULLIF(BTRIM(type), ''),
                NULLIF(BTRIM(sub_category), ''),
                NULLIF(BTRIM(packsize), ''),
                NULLIF(REGEXP_REPLACE(BTRIM(price), '[^0-9.\\-]', '', 'g'), '')::NUMERIC(10,2),
                NULLIF(BTRIM(composition), ''),
                NULLIF(BTRIM(image_url), ''),
                NULLIF(description, '')
            FROM medicines_stage
            WHERE NULLIF(BTRIM(product_name), '') IS NOT NULL
            ORDER BY NULLIF(BTRIM(product_name), '') ASC
            """
        )
        inserted = cursor.rowcount
    return inserted


def main() -> None:
    parser = argparse.ArgumentParser(description="Bulk load the inventory CSV into PostgreSQL")
    parser.add_argument("csv", nargs="?", type=Path, default=DEFAULT_CSV)
    parser.add_argument(
        "--replace",
        action="store_true",
        help="Replace medicines and dependent rows (CASCADE); default is append",
    )
    args = parser.parse_args()

    count = csv_row_count(args.csv)
    inserted = load(args.csv, args.replace)
    print(f"CSV rows: {count}")
    print(f"Inserted medicines: {inserted}")


if __name__ == "__main__":
    main()
