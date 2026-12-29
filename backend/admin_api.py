import os
import re
from pathlib import Path

import jwt
import psycopg
import requests
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BACKEND_DIR = Path(__file__).resolve().parent
COGNITO_REGION = os.getenv("COGNITO_REGION", "ap-south-1")
COGNITO_USER_POOL_ID = os.getenv("COGNITO_USER_POOL_ID", "")
COGNITO_APP_CLIENT_ID = os.getenv("COGNITO_APP_CLIENT_ID", "")
JWKS_URL = (
    f"https://cognito-idp.{COGNITO_REGION}.amazonaws.com/{COGNITO_USER_POOL_ID}/.well-known/jwks.json"
    if COGNITO_USER_POOL_ID
    else ""
)
JWKS_CLIENT = jwt.PyJWKClient(JWKS_URL) if JWKS_URL else None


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


def verify_cognito_token(token: str):
    if not JWKS_CLIENT or not COGNITO_APP_CLIENT_ID:
        raise HTTPException(status_code=503, detail="Cognito configuration is missing")
    try:
        signing_key = JWKS_CLIENT.get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=COGNITO_APP_CLIENT_ID,
            issuer=f"https://cognito-idp.{COGNITO_REGION}.amazonaws.com/{COGNITO_USER_POOL_ID}",
        )
        if claims.get("token_use") != "id":
            raise jwt.InvalidTokenError("Expected an ID token")
        groups = claims.get("cognito:groups", [])
        if "admin" not in groups:
            raise HTTPException(status_code=403, detail="Admin access required")
        return claims
    except HTTPException:
        raise
    except (jwt.PyJWTError, requests.RequestException):
        raise HTTPException(status_code=401, detail="Invalid or expired token")


allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app = FastAPI(title="OneStopMed Admin API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/", include_in_schema=False)
def root():
    return {"service": "OneStopMed Admin API"}


class ReceivedOrderRequest(BaseModel):
    pasted_text: str = ""
    customer_name: str = ""
    phone: str = ""
    email: str = ""
    order_text: str = ""


class OrderStatusRequest(BaseModel):
    status: str


def authenticated(request: Request):
    authorization = request.headers.get("Authorization", "")
    scheme, separator, token = authorization.partition(" ")
    if not separator or scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(status_code=401, detail="Not authenticated")
    return verify_cognito_token(token.strip())


@app.get("/auth/me")
def me(request: Request):
    claims = authenticated(request)
    return {"email": claims.get("email", claims.get("sub")), "name": claims.get("name", claims.get("email", "Admin"))}


@app.get("/inventory")
def inventory(request: Request, search: str = "", page: int = 1, limit: int = 25):
    authenticated(request)
    page = max(page, 1)
    limit = min(max(limit, 1), 100)
    term = f"%{search}%"
    with connection() as con, con.cursor() as cur:
        if search:
            cur.execute(
                "SELECT COUNT(*) FROM medicines WHERE product_name ILIKE %s OR manufacturer ILIKE %s",
                (term, term),
            )
        else:
            cur.execute("SELECT COUNT(*) FROM medicines")
        total = cur.fetchone()[0]
        if search:
            cur.execute(
                """SELECT id, product_name, manufacturer, sub_category, packsize, price, stock_quantity
                   FROM medicines WHERE product_name ILIKE %s OR manufacturer ILIKE %s
                   ORDER BY product_name LIMIT %s OFFSET %s""",
                (term, term, limit, (page - 1) * limit),
            )
        else:
            cur.execute(
                """SELECT id, product_name, manufacturer, sub_category, packsize, price, stock_quantity
                   FROM medicines ORDER BY product_name LIMIT %s OFFSET %s""",
                (limit, (page - 1) * limit),
            )
        rows = cur.fetchall()
        columns = [desc.name for desc in cur.description]
    items = []
    for row in rows:
        item = dict(zip(columns, row))
        item["category"] = item.pop("sub_category")
        item["stock"] = item.pop("stock_quantity") or 0
        items.append(item)
    return {"items": items, "total": total, "page": page, "pages": max(1, (total + limit - 1) // limit)}


@app.get("/orders")
def get_orders(request: Request):
    authenticated(request)
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """SELECT id, customer_name,
                      customer_phone AS phone, customer_email AS email,
                      COALESCE(notes, '') AS order_text, status, source,
                      created_at AS received_at
               FROM orders ORDER BY id DESC"""
        )
        rows = cur.fetchall()
        columns = [desc.name for desc in cur.description]
    return {"items": [dict(zip(columns, row)) for row in rows]}


@app.post("/orders", status_code=201)
def create_order(payload: ReceivedOrderRequest, request: Request):
    authenticated(request)
    name = payload.customer_name.strip()
    phone = payload.phone.strip()
    email = payload.email.strip()
    order_text = payload.order_text.strip()
    if payload.pasted_text.strip():
        text = payload.pasted_text
        name_match = re.search(r"(?im)^Name\s*[:\-]\s*(.+)$", text)
        phone_match = re.search(r"(?im)^Phone(?: number)?\s*[:\-]\s*(.+)$", text)
        email_match = re.search(r"(?im)^Email\s*[:\-]\s*(.+)$", text)
        order_match = re.search(r"(?ims)^Order\s*[:\-]\s*(.*)$", text)
        name = name or (name_match.group(1).strip() if name_match else "")
        phone = phone or (phone_match.group(1).strip() if phone_match else "")
        email = email or (email_match.group(1).strip() if email_match else "")
        order_text = order_text or (order_match.group(1).strip() if order_match else "")
    missing = [field for field, value in (("name", name), ("phone", phone), ("email", email), ("order", order_text)) if not value]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing: {', '.join(missing)}")
    with connection() as con, con.cursor() as cur:
        cur.execute(
            """INSERT INTO orders (customer_name, customer_phone, customer_email, notes, status, source)
               VALUES (%s, %s, %s, %s, 'New', 'Manual') RETURNING id""",
            (name, phone, email, order_text),
        )
        order_id = cur.fetchone()[0]
        cur.execute(
            "INSERT INTO order_items (order_id, product_name, quantity, unit_price) VALUES (%s, %s, 1, 0)",
            (order_id, order_text),
        )
    return {"id": order_id, "status": "New"}


@app.patch("/orders/{order_id}/status")
def update_status(order_id: int, payload: OrderStatusRequest, request: Request):
    authenticated(request)
    if payload.status not in {"New", "Processing", "Completed", "Cancelled"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    with connection() as con, con.cursor() as cur:
        cur.execute("UPDATE orders SET status=%s WHERE id=%s", (payload.status, order_id))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Order not found")
    return {"id": order_id, "status": payload.status}
