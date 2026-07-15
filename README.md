# AI Task Processing Platform

A small platform where signed-in users submit text-processing "AI tasks" (uppercase, lowercase, reverse, word count) that run asynchronously on a Python worker and report back status, logs, and results in real time.

- **Frontend**: React + Vite
- **Backend**: Node.js + Express, MongoDB (Mongoose), JWT auth
- **Worker**: Python, consumes a Redis queue
- **Queue**: Redis (`RPUSH`/`BLPOP`)

The Kubernetes manifests and ArgoCD configuration for deploying this live in the separate [`ai-task-platform-infra`](../ai-task-platform-infra) repository. See `../ARCHITECTURE.md` for the system design write-up.

## Running locally with Docker Compose

Requirements: Docker and Docker Compose.

```bash
cp .env.example .env      # edit JWT_SECRET / Mongo credentials if you want
docker compose up --build
```

This starts MongoDB, Redis, the backend API, one worker replica, and the frontend. Once the containers are healthy:

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api (health check at `/health`)

Register an account, submit a task, and watch it move from `pending` → `running` → `success` on the task detail page (it polls every 2 seconds).

To run more than one worker locally:

```bash
docker compose up --build --scale worker=3
```

## Running the services individually (without Docker)

Each service also runs standalone if you have Node 20+, Python 3.12+, MongoDB, and Redis available locally.

**Backend**
```bash
cd backend
npm install
cp .env.example .env   # if present, otherwise set the vars below directly
npm run dev
```
Required env vars: `MONGO_URI`, `JWT_SECRET`, `REDIS_HOST`, `REDIS_PORT`. See `src/config/env.js` for the full list and defaults.

**Worker**
```bash
cd worker
python -m venv .venv && source .venv/bin/activate   # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
python worker.py
```
Required env vars: `MONGO_URI`, `REDIS_HOST`, `REDIS_PORT`.

**Frontend**
```bash
cd frontend
npm install
npm run dev
```
Set `VITE_API_URL` in `frontend/.env` if the backend isn't at `http://localhost:5000/api`.

## Linting

```bash
cd backend && npm run lint
cd frontend && npm run lint
cd worker && pip install flake8 && flake8 .
```

These are the same checks the CI pipeline runs on every push.

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `MONGO_URI` | backend, worker | Full MongoDB connection string |
| `DB_NAME` | worker | Database name (backend gets this from `MONGO_URI` directly) |
| `REDIS_HOST` / `REDIS_PORT` | backend, worker | Redis connection |
| `TASK_QUEUE_KEY` | backend, worker | Name of the Redis list used as the queue |
| `JWT_SECRET` / `JWT_EXPIRY` | backend | Token signing |
| `CORS_ORIGIN` | backend | Allowed frontend origin |
| `VITE_API_URL` | frontend (build-time) | Where the SPA sends API requests |

## CI/CD

`.github/workflows/ci-cd.yml` lints all three services, builds and pushes Docker images to Docker Hub, then bumps the image tags in the infra repo so ArgoCD picks up the new version. It needs these repository secrets to run past the lint stage:

| Secret | Value |
|---|---|
| `DOCKERHUB_USERNAME` | your Docker Hub username |
| `DOCKERHUB_TOKEN` | a Docker Hub access token |
| `INFRA_REPO` | `yourgithubusername/ai-task-platform-infra` |
| `INFRA_REPO_TOKEN` | a GitHub PAT with write access to that repo |

You'll also need to replace the placeholder `yourdockerhubusername` in the infra repo's `k8s/kustomization.yaml` and Deployment manifests with your actual Docker Hub username so the images CI pushes match what Kubernetes pulls.
