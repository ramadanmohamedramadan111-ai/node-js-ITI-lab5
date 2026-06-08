# NodeJs App 5

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and fill in your MongoDB, JWT, Gmail, and Kashier values.

3. Start the server:

```bash
npm run dev
```

The server runs on `PORT` from `.env`, or `3000` by default.

## Ngrok Webhook

Kashier needs a public HTTPS webhook URL. In a separate terminal, run:

```bash
ngrok http 3000
```

Copy the HTTPS URL into `.env`:

```bash
KASHIER_WEBHOOK_URL=https://your-ngrok-url.ngrok-free.app/api/donations/webhook
```

Restart the server after changing `.env`.

## Main Routes

- `POST /api/users` - sign up and send welcome email.
- `POST /api/users/login` - sign in.
- `POST /api/donations` - create donation payment link.
- `POST /api/donations/webhook` - Kashier webhook.
- `GET /api/donations` - current user's donation history.
- `GET /api/donations/all` - admin view for all donations.
