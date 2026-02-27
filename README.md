# MicroStore — Full-Stack Microservices

A production-ready microservices demo with:

| Service | Stack | Port | Role |
|---|---|---|---|
| **api-gateway** | Node.js + Express | 3000 | Main entry point — routes all requests |
| **auth-service** | Go + Gin + GORM | 8081 | JWT auth, register/login |
| **product-service** | Spring Boot + JPA | 8082 | Product CRUD with PostgreSQL |
| **realtime-service** | Python Django + Channels | 8083 | LiveKit rooms + WebSocket chat |
| **frontend** | React + Vite + LiveKit | 80 | Full UI |
| **livekit** | LiveKit Server | 7880 | Real-time video/audio |
| **postgres-auth** | PostgreSQL 16 | 5433 | Auth DB |
| **postgres-products** | PostgreSQL 16 | 5434 | Products DB |
| **redis** | Redis 7 | 6379 | Django Channels layer |

## Architecture

```
Browser
  └─► React Frontend (port 80 / 3001 in dev)
        ├─► /api/*  ──► API Gateway (3000)
        │                 ├─► /api/auth/*      ──► Auth Service (8081) ──► postgres-auth
        │                 ├─► /api/products/*  ──► Product Service (8082) ──► postgres-products
        │                 └─► /api/realtime/*  ──► Realtime Service (8083) ──► redis
        │
        ├─► /ws/*   ──► Realtime Service WebSocket (Django Channels)
        └─► LiveKit Client SDK ──► LiveKit Server (7880)
```

## Quick Start (Docker)

```bash
# 1. Clone / navigate to the project
cd claudeMicroservices

# 2. Copy env and edit if needed
cp .env.example .env

# 3. Build and start everything
docker compose up --build

# 4. Open your browser
open http://localhost        # React frontend
open http://localhost:3000/health/all  # Gateway health
```

## Development (without Docker)

### Auth Service (Go)
```bash
cd auth-service
go mod tidy        # downloads dependencies + generates go.sum
export DB_HOST=localhost DB_PORT=5433 DB_USER=authuser DB_PASSWORD=authpass DB_NAME=authdb
export JWT_SECRET=dev-secret
go run .
```

### Product Service (Spring Boot)
```bash
cd product-service
./mvnw spring-boot:run \
  -Dspring-datasource.url=jdbc:postgresql://localhost:5434/productsdb
```

### Realtime Service (Django)
```bash
cd realtime-service
pip install -r requirements.txt
export REDIS_URL=redis://localhost:6379/0
export LIVEKIT_API_KEY=devkey LIVEKIT_API_SECRET=devsecret
daphne -p 8083 config.asgi:application
```

### API Gateway (Node.js)
```bash
cd api-gateway
npm install
npm run dev   # uses nodemon
```

### Frontend (React)
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev   # http://localhost:3001
```

## API Reference

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | No | Create account |
| POST | `/login` | No | Get JWT token |
| GET | `/validate` | JWT | Validate token |
| GET | `/me` | JWT | Get own profile |

### Products (`/api/products`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | Optional | List / search / filter products |
| GET | `/:id` | Optional | Get single product |
| GET | `/categories` | Optional | List all categories |
| POST | `/` | JWT | Create product |
| PUT | `/:id` | JWT | Update product |
| DELETE | `/:id` | JWT | Delete product |

### Realtime (`/api/realtime`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/rooms` | JWT | List public rooms |
| POST | `/rooms` | JWT | Create room → returns LiveKit token |
| POST | `/rooms/:id/join` | JWT | Join room → returns LiveKit token |
| DELETE | `/rooms/:id` | JWT | Delete room (host only) |

### WebSocket
```
ws://localhost:8083/ws/rooms/<room_name>/?token=<JWT>
```
Messages:
```json
// Send
{ "type": "chat", "message": "Hello!" }

// Receive
{ "type": "chat",        "message": "Hello!", "user_id": 1, "email": "a@b.com" }
{ "type": "user_joined", "user_id": 2, "email": "b@c.com" }
{ "type": "user_left",   "user_id": 2 }
```

## LiveKit

The stack ships a local LiveKit dev server (`--dev` mode).
For production use [LiveKit Cloud](https://cloud.livekit.io) and set:
```
LIVEKIT_API_KEY=your_cloud_key
LIVEKIT_API_SECRET=your_cloud_secret
LIVEKIT_URL=wss://your-project.livekit.cloud
```
