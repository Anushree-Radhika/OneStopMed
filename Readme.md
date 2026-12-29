# Harish Voice-to-Order

Real-time web voice ordering and human-in-the-loop two-party verification for **Harish Medical & Wholesaler**.

## Problem & Solution

Retail and wholesale medical shops receive high-volume medicine orders verbally, which are prone to misheard drug names, stock mismatches, and unverified quantities. **Harish Voice-to-Order** solves this with a two-party verification workflow:

1. **Live Voice Capture (`/order`):** Customers speak naturally into their browser microphone. Audio (16 kHz linear PCM) streams over WebSocket to **Amazon Transcribe Streaming (`en-IN`)** for real-time partial and final transcripts.
2. **AI Extraction & Catalog Matching:** **Amazon Bedrock** (`converse` API, with automatic **Google Gemini API** fallback on `ClientError`) extracts structured medicine names and quantities, then fuzzy-matches them against an in-memory **DynamoDB** `medicines` + `inventory` cache using `difflib.SequenceMatcher`.
3. **Pharmacist Review (`/` and `/admin`):** The shopkeeper inspects the voice transcript, compares requested vs. live stock quantities, edits `approved_qty`, and clicks **Approve & Send Bill**.
4. **1-Click Customer Confirmation:** A Gmail SMTP SSL email sends an itemized HTML bill with a 24-hour **Confirm & Book Order** link (`GET /orders/{order_id}/confirm-email?token=...`), which atomically marks the order `CONFIRMED` and deducts `inventory` stock via **DynamoDB `TransactWriteItems`**.

## Architecture

- **Frontend (`/frontend`):** Next.js (App Router, TypeScript, Tailwind CSS, `lucide-react`)
- **Backend (`/backend`):** FastAPI + Uvicorn (Dockerized for AWS ECS Fargate + ALB in `ap-south-1`), exposing REST endpoints, `/health`, and WebSocket `/ws/voice-order`
- **Database:** Amazon DynamoDB (`ap-south-1`, provisioned 5 RCU / 5 WCU) across 7 tables:
  `admins`, `call_sessions` (GSIs: `order_id-index`, `created_at-index`), `customers`, `medicines`, `inventory`, `orders` (GSI: `status-index`), `order_items`

## Local Setup

### 1. Create & Seed DynamoDB Tables

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cd ..
python scripts/create_tables.py
```

Default seeded admin credentials:
- **Email:** `admin@harishmedical.in`
- **Password:** `Harish@2026` (override with `SEED_ADMIN_PASSWORD`)

### 2. Run Backend

```bash
cd backend
cp .env.example .env   # Fill in AWS credentials/region, JWT_SECRET, SMTP_USER, SMTP_APP_PASSWORD, GEMINI_API_KEY
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Run Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open:
- Customer Voice Order: `http://localhost:3000/order`
- Shopkeeper Admin Portal: `http://localhost:3000/admin` (or `http://localhost:3000/`)

## AWS ECS Fargate + ALB Deployment (`ap-south-1`)

1. **Create IAM Task Role & Policy:**
   ```bash
   aws iam create-role --role-name harish-voice-task-role --assume-role-policy-document file://infra/ecs-trust-policy.json
   aws iam put-role-policy --role-name harish-voice-task-role --policy-name harish-task-policy --policy-document file://infra/harish-task-policy.json
   ```
2. **Build & Push Docker Image to ECR:**
   ```bash
   cd backend
   docker build -t harish-voice-backend .
   # Tag and push to your ap-south-1 ECR repository
   ```
3. **Configure ALB & ECS Service:**
   - Create an Application Load Balancer forwarding HTTPS (`443`) to the ECS Fargate target group on port `8000` with health check path `/health`.
   - **Important for WebSockets:** Set the ALB **Idle timeout** to **`300` seconds** (`300s`) so long-lived `/ws/voice-order` sessions do not drop prematurely.
   - Set environment variables (`AWS_REGION=ap-south-1`, `FRONTEND_URL`, `BACKEND_PUBLIC_URL`, `JWT_SECRET`, `SMTP_USER`, `SMTP_APP_PASSWORD`, `GEMINI_API_KEY`) in the ECS Task Definition (or AWS SSM Parameter Store).
