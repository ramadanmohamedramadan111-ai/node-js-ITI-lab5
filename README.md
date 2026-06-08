# NodeJs App 5

Authenticated Node.js API with MongoDB, Gmail emails, and Kashier payment donations.

The project runs with Docker Compose. You do not need to install MongoDB locally.

## Requirements

- Docker and Docker Compose
- A Gmail account with 2-Step Verification and an App Password
- Kashier test merchant credentials
- ngrok, or any HTTPS tunnel, for testing Kashier webhooks

## 1. Clone And Prepare Env

```bash
git clone <repo-url>
cd NodeJs-app-5
cp .env.example .env
```

Fill `.env` with your own values:

```env
PORT=3000
MONGO_URI=mongodb://mongo:27017/labdb
JWT_SECRET=replace_with_long_secret
JWT_EXPIRES_IN=1h

EMAIL_USER=your.gmail.address@gmail.com
EMAIL_PASS=your_gmail_app_password

KASHIER_MERCHANT_ID=your_kashier_merchant_id
KASHIER_API_KEY=your_kashier_api_key
KASHIER_SECRET_KEY=your_kashier_secret_key
KASHIER_WEBHOOK_URL=https://your-ngrok-url.ngrok-free.app/api/donations/webhook
KASHIER_MERCHANT_REDIRECT=https://example.com/redirect
```

Important:

- Do not commit `.env`.
- Inside Docker, MongoDB is available as `mongodb://mongo:27017/labdb`.
- The app listens on port `3000` inside the container, and Docker exposes it on `http://localhost:3003`.

## 2. Run With Docker

Build and start the app, MongoDB, and Mongo Express:

```bash
docker compose up --build
```

Use these URLs:

- API: `http://localhost:3003/api`
- Mongo Express: `http://localhost:8081`

Stop containers:

```bash
docker compose down
```

Stop containers and delete the MongoDB volume:

```bash
docker compose down -v
```

## 3. Setup Ngrok For Kashier Webhook

Kashier must call your local API through a public HTTPS URL.

In another terminal, run:

```bash
ngrok http 3003
```

Copy the HTTPS URL from ngrok and update `.env`:

```env
KASHIER_WEBHOOK_URL=https://your-ngrok-url.ngrok-free.app/api/donations/webhook
```

Restart the app after changing `.env`:

```bash
docker compose down
docker compose up --build
```

## 4. API Routes

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users` | No | Sign up user and send welcome email |
| `POST` | `/api/users/login` | No | Sign in and get JWT |
| `POST` | `/api/donations` | User token | Create donation and Kashier payment link |
| `POST` | `/api/donations/webhook` | Kashier signature | Receive payment webhook |
| `GET` | `/api/donations` | User token | Get current user's donations |
| `GET` | `/api/donations/all` | Admin token | Get all donations with donor data |

## 5. Manual Test Flow

You can test with Postman, Thunder Client, or `curl`.

### A. Sign Up

```bash
curl -X POST http://localhost:3003/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "123456",
    "role": "user"
  }'
```

Expected:

- Response status `201`.
- User is saved in MongoDB.
- A welcome email is sent to the user's email.

### B. Sign In

```bash
curl -X POST http://localhost:3003/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123456"
  }'
```

Expected response contains a token:

```json
{
  "status": "success",
  "data": {
    "token": {
      "token": "JWT_HERE"
    }
  }
}
```

Copy the JWT value and use it as:

```text
Authorization: Bearer JWT_HERE
```

### C. Create Donation Payment Link

```bash
curl -X POST http://localhost:3003/api/donations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer JWT_HERE" \
  -d '{
    "amount": 50
  }'
```

Expected:

- Response status `201`.
- A donation is created with status `pending`.
- Response contains a Kashier payment `link`.

Open the `link` in your browser and complete the payment using Kashier test payment data.

### D. Confirm Webhook Result

After payment, Kashier calls:

```text
POST /api/donations/webhook
```

Expected for successful payment:

- Donation status changes from `pending` to `completed`.
- A thank-you donation email is sent.

Expected for failed payment:

- Donation status changes to `failed`.
- No thank-you email is sent.

You can check donations in Mongo Express:

```text
http://localhost:8081
```

Database:

```text
labdb
```

Collection:

```text
donations
```

### E. Get My Donations

```bash
curl http://localhost:3003/api/donations \
  -H "Authorization: Bearer JWT_HERE"
```

Expected:

- Response contains only the logged-in user's donations.
- Donations are sorted newest first.

### F. Test Admin Donations Endpoint

Create an admin user:

```bash
curl -X POST http://localhost:3003/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "123456",
    "role": "admin"
  }'
```

Sign in as admin:

```bash
curl -X POST http://localhost:3003/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "123456"
  }'
```

Then call:

```bash
curl http://localhost:3003/api/donations/all \
  -H "Authorization: Bearer ADMIN_JWT_HERE"
```

Expected:

- Response contains all donations.
- Each donation has populated user data with `name` and `email`.
- Password is not returned.

## 6. Useful Docker Commands

View logs:

```bash
docker compose logs app
```

Follow logs:

```bash
docker compose logs -f app
```

Restart only the app:

```bash
docker compose restart app
```

Open a shell inside the app container:

```bash
docker compose exec app sh
```

Open Mongo shell:

```bash
docker exec -it mongo_db_5 mongosh labdb
```

## 7. Lab 5 Checklist

- Signup sends a Gmail welcome email.
- Login returns a JWT.
- Authenticated user can create a donation.
- Donation response contains a Kashier payment link.
- Kashier webhook is public through ngrok.
- Webhook signature is validated.
- Successful payment marks donation as `completed`.
- Failed payment marks donation as `failed`.
- Successful payment sends donation receipt email.
- `GET /api/donations` returns current user's donations.
- `GET /api/donations/all` works only for admins.
