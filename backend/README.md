# Local development

1. Copy each `.env.example` to `.env` beside it and fill in the required API keys.
   Keep the Firebase Admin `serviceAccountKey.json` in `services/auth/`; it is
   mounted into the local auth container and is never copied into its image.
2. From `backend`, run `docker compose up --build`. This starts MongoDB, Redis,
   the gateway, and all four backend services.
3. In another terminal, copy `frontend/.env.example` to `frontend/.env`, fill in
   the Firebase web API key and Razorpay public key, then run `npm ci` and
   `npm run dev` from `frontend`.

The local Vite server sends `/api` requests to the gateway on port 8000. Stop
the backend with `docker compose down`; add `-v` only if you also want to remove
the local MongoDB data.
Use Node.js 24.12 or newer for the frontend.

# ECS runtime configuration

The deploy workflow builds and publishes images; ECS task definitions must
provide runtime configuration:

- Gateway: `FRONTEND_URL`, `AUTH_SERVICE`, `CHAT_SERVICE`, `AGENT_SERVICE`,
  `BILLING_SERVICE`, and `REDIS_URL`.
- Auth: `MONGODB_URI`, `REDIS_URL`, and `FIREBASE_SERVICE_ACCOUNT_JSON`.
- Chat: `MONGODB_URI` and `REDIS_URL`.
- Agent: `MONGODB_URI`, `REDIS_URL`, `CHAT_SERVICE_URL`, `AUTH_SERVICE_URL`,
  provider API keys, and S3/Qdrant configuration.
- Billing: `MONGODB_URI`, `AUTH_SERVICE_URL`, and Razorpay credentials.

Set container ports to 8000 through 8004. Auth must receive
`FIREBASE_SERVICE_ACCOUNT_JSON` as a task secret because the credential file is
deliberately excluded from images. The frontend GitHub Actions secrets are
`VITE_FIREBASE_API_KEY`, `VITE_SERVER_URL` (the public gateway/API URL), and
`VITE_RAZORPAY_KEY_ID`.
