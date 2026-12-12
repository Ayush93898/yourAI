# SinceWhen.AI

SinceWhen.AI ek full-stack, multi-agent AI assistant hai jo chat, coding, web search, PDF analysis/generation, PPT generation aur image understanding provide karta hai. Isme React frontend, API gateway aur independent Node.js microservices shamil hain.

## Features

- Google Firebase authentication
- AI-powered general chat aur conversation history
- Coding assistant
- Tavily-backed web search
- Vision aur image analysis
- PDF summarization, question-answering aur PDF generation
- PowerPoint presentation generation
- PDF/image file uploads
- Razorpay-based plans aur credit management
- MongoDB conversation storage
- Redis-backed shared infrastructure
- AWS S3 artifact storage aur Qdrant vector search
- Responsive React UI

## Tech Stack

### Frontend

- React 19
- Vite 8
- Redux Toolkit
- Tailwind CSS 4
- Firebase Authentication
- Axios
- Motion aur Lucide icons
- Monaco Editor, KaTeX aur Markdown rendering

### Backend

- Node.js aur Express 5
- MongoDB / Mongoose
- Redis
- LangChain aur LangGraph
- Groq, Google Gemini, OpenRouter aur Tavily
- Firebase Admin
- Razorpay
- AWS S3
- Qdrant

### Infrastructure

- Docker aur Docker Compose
- AWS ECS/ECR
- AWS S3 aur CloudFront
- GitHub Actions

## Architecture

```text
React Frontend
      |
      v
API Gateway :8000
      |
      +--> Auth Service :8001
      +--> Chat Service :8002
      +--> Agent Service :8003
      +--> Billing Service :8004
                    |
                    +--> MongoDB
                    +--> Redis
                    +--> AWS S3
                    +--> Qdrant
                    +--> AI providers
```

| Service | Port | Responsibility |
| --- | --- | --- |
| Gateway | `8000` | Authentication middleware, CORS, routing aur proxying |
| Auth | `8001` | Firebase login, logout, plans aur credits |
| Chat | `8002` | Conversations aur message history |
| Agent | `8003` | Agent routing, AI responses, file processing aur artifacts |
| Billing | `8004` | Razorpay orders aur payment verification |
| MongoDB | `27017` | Persistent application data |
| Redis | `6379` | Shared Redis-backed infrastructure |

## Agent Modes

Frontend se following modes select kiye ja sakte hain:

| Mode | Description |
| --- | --- |
| `Auto` | Request aur uploaded file ke hisaab se agent choose karta hai |
| `Chat` | General conversation |
| `Coding` | Code generation aur programming help |
| `PDF` | PDF creation, analysis, summarization aur PDF questions |
| `PPT` | PowerPoint creation aur presentation analysis |
| `Vision` | Image understanding aur image-related questions |
| `Search` | Current web information search |

## Project Structure

```text
yourAI/
├── backend/
│   ├── docker-compose.yml
│   ├── gateway/
│   ├── services/
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── agent/
│   │   └── billing/
│   └── shared/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── redux/
│   │   └── util/
│   └── public/
└── .github/workflows/deploy.yml
```

## Prerequisites

- Node.js `24.12+` for frontend
- Docker Desktop with Docker Compose
- Firebase project
- AI provider API keys
- Razorpay account
- AWS S3 bucket for artifacts (optional for basic chat, required for artifact uploads/downloads)
- Qdrant instance (required for PDF RAG features)

## Local Setup

### 1. Repository clone karein

```bash
git clone <repository-url>
cd yourAI
```

### 2. Environment files configure karein

Example files ke names ke saath copies banayein:

```text
backend/gateway/.env.example          -> backend/gateway/.env
backend/services/auth/.env.example    -> backend/services/auth/.env
backend/services/chat/.env.example    -> backend/services/chat/.env
backend/services/agent/.env.example   -> backend/services/agent/.env
backend/services/billing/.env.example  -> backend/services/billing/.env
frontend/.env.example                 -> frontend/.env
```

PowerShell se sabse quick copy:

```powershell
Copy-Item backend/gateway/.env.example backend/gateway/.env
Copy-Item backend/services/auth/.env.example backend/services/auth/.env
Copy-Item backend/services/chat/.env.example backend/services/chat/.env
Copy-Item backend/services/agent/.env.example backend/services/agent/.env
Copy-Item backend/services/billing/.env.example backend/services/billing/.env
Copy-Item frontend/.env.example frontend/.env
```

### 3. Firebase credentials add karein

Firebase Console se service account JSON download karke:

```text
backend/services/auth/serviceAccountKey.json
```

par save karein. Docker Compose is file ko read-only mount karta hai; isse Git mein commit na karein.

### 4. Frontend environment configure karein

`frontend/.env`:

```env
VITE_FIREBASE_API_KEY=<firebase-web-api-key>
VITE_SERVER_URL=http://localhost:8000
VITE_RAZORPAY_KEY_ID=<razorpay-public-key>
```

### 5. Backend environment configure karein

`backend/services/agent/.env` mein provider keys aur integrations add karein:

```env
GROQ_API_KEY=
GOOGLE_API_KEY=
TAVILY_API_KEY=
OPENROUTER_API_KEY=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
QDRANT_API_KEY=
QDRANT_URL=
```

`backend/services/billing/.env` mein Razorpay credentials set karein:

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

### 6. Docker se backend start karein

```bash
cd backend
docker compose up --build
```

Gateway aur services available rahenge:

- Gateway: `http://localhost:8000`
- Auth: `http://localhost:8001`
- Chat: `http://localhost:8002`
- Agent: `http://localhost:8003`
- Billing: `http://localhost:8004`

Backend stop karne ke liye:

```bash
docker compose down
```

MongoDB ka local data bhi delete karne ke liye:

```bash
docker compose down -v
```

### 7. Frontend start karein

New terminal:

```bash
cd frontend
npm ci
npm run dev
```

Frontend default `http://localhost:5173` par open hoga.

Vite development mode mein `/api` requests gateway ke `8000` port par proxy hoti hain.

## Frontend Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Built app preview
npm run lint     # ESLint checks
```

## Main API Routes

Gateway ke under routes:

| Route | Purpose |
| --- | --- |
| `/api/auth/login` | Firebase ID token se login |
| `/api/auth/logout` | Session/logout |
| `/api/auth/update-plan` | User plan update |
| `/api/chat/create-conversation` | New conversation create |
| `/api/chat/get-conversation` | User conversations list |
| `/api/chat/update-conversation` | Conversation title update |
| `/api/chat/save-message` | Message persist |
| `/api/chat/get-message/:conversationId` | Conversation messages fetch |
| `/api/agent/chat` | AI agent request aur file upload |
| `/api/billing/create` | Razorpay order create |
| `/api/billing/verify` | Payment verification |
| `/api/me` | Current authenticated user |

## Docker Services

`backend/docker-compose.yml` Redis, MongoDB aur sabhi five application services start karta hai. Service dependencies health checks ke saath configured hain.

Log dekhne ke liye:

```bash
docker compose logs -f
```

Specific service ke logs:

```bash
docker compose logs -f agent
```

## Deployment

Push to `main` branch `.github/workflows/deploy.yml` ko trigger karta hai. Workflow:

1. Docker images build karta hai
2. Images AWS ECR mein push karta hai
3. ECS services ko redeploy karta hai
4. Frontend build aur S3 sync karta hai
5. CloudFront cache invalidate karta hai

Required AWS/GitHub secrets aur ECS values setup karne ke baad deployment run hota hai.

Backend ECS services ko runtime env vars chahiye:

- Gateway: service URLs, frontend URL aur Redis URL
- Auth: MongoDB, Redis aur Firebase service-account JSON
- Chat: MongoDB aur Redis
- Agent: MongoDB, Redis, provider keys, S3 aur Qdrant
- Billing: MongoDB, auth URL aur Razorpay credentials

Frontend GitHub secrets:

```text
VITE_FIREBASE_API_KEY
VITE_SERVER_URL
VITE_RAZORPAY_KEY_ID
AWS_REGION
AWS_ACCOUNT_ID
AWS_ACCESS_KEY
AWS_SECRET_ACCESS_KEY
ECS_CLUSTER
GATEWAY_SERVICE
AUTH_SERVICE
CHAT_SERVICE
AGENT_SERVICE
BILLING_SERVICE
S3_BUCKET
CLOUDFRONT_DISTRIBUTION_ID
```

Additional workflow secrets repository/ECS configuration ke according host-specific credentials ko refer kar sakte hain.

## Security Notes

- `.env` aur credential JSON files ko Git mein commit na karein
- Firebase `serviceAccountKey.json` ko auth service ke mount path par rakhein
- Production mein CORS origin aur public API URLs explicitly configure karein
- API keys ko logs, screenshots aur client-side source mein expose na karein
- MongoDB aur Redis ko production mein public access se protect karein

