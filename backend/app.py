from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from admin_api import app as admin_app
from admin_portal.main import app as admin_portal_app
from customer_api import app as customer_app


app = FastAPI(title="OneStopMed API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/admin-portal", admin_portal_app)
app.mount("/admin", admin_app)
app.mount("/", customer_app)
