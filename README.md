# Persona

Persona is a SaaS platform for creating and using personalized AI assistants. Each assistant can have its own role, instructions, personality, and model provider, so users can work with assistants powered by multiple AI providers from one platform.

> **Sprint 1 foundation:** the interface currently uses clearly labelled sample data. Authentication, assistant management, conversations, and AI integrations are not implemented yet.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Vitest
- **Backend:** Python, FastAPI, Pydantic Settings, SQLAlchemy, Alembic, Pytest
- **Database:** PostgreSQL, installed and run natively on macOS with Homebrew
- **Quality and CI:** Ruff, Pytest, TypeScript, Vitest, GitHub Actions

Persona does not require Docker or Docker Compose. PostgreSQL, the API, and the frontend run as separate local processes.

## Prerequisites

- macOS with [Homebrew](https://brew.sh/)
- Node.js 22 LTS and npm
- Python 3.12
- PostgreSQL 17 (installed below with Homebrew)

## Install and start PostgreSQL

Install PostgreSQL and start its local service:

```sh
brew install postgresql@17
brew services start postgresql@17
export PATH="$(brew --prefix postgresql@17)/bin:$PATH"
```

The `PATH` command makes PostgreSQL's keg-only tools available in the current terminal. Create the local Persona database once, owned by your macOS user:

```sh
createdb persona
psql -d persona -c 'SELECT version();'
```

If the database already exists, skip `createdb`. Homebrew stores PostgreSQL's cluster outside this repository; stopping the service does not delete the database. To stop it later, run `brew services stop postgresql@17`.

## Configure the application

From the repository root, create a local environment file:

```sh
cp .env.example .env
```

The example connection URL uses the current macOS account and the local database `persona`; no API keys or paid AI provider configuration are used in this sprint. `.env` is ignored by Git.

## Start the backend

In a terminal at the repository root:

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
alembic -c backend/alembic.ini upgrade head
uvicorn --app-dir backend app.main:app --reload
```

The API listens at <http://localhost:8000>. Check liveness at <http://localhost:8000/health>, database readiness at <http://localhost:8000/health/ready>, and the interactive API docs at <http://localhost:8000/docs>.

The first Alembic revision is an empty baseline by design. Product tables will be added alongside their future features.

## Start the frontend

In a separate terminal at the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. The dashboard and other pages are a visual foundation and clearly identify their sample data; they are not yet connected to product APIs.

## Tests and quality checks

Frontend (from `frontend/`):

```sh
npm run typecheck
npm test -- --run
npm run build
```

Backend (from the repository root, with `.venv` active):

```sh
ruff check backend/app backend/tests backend/alembic
pytest backend/tests
alembic -c backend/alembic.ini upgrade head
```

GitHub Actions runs Ruff, an offline Alembic migration check, and Pytest for the backend, plus TypeScript checks, Vitest, and a production build for the frontend.

## Project layout

```text
frontend/                 React application and frontend tests
backend/app/modules/health/ HTTP health and readiness endpoints
backend/app/core/         Application configuration
backend/app/database/     SQLAlchemy engine and session setup
backend/alembic/          Database migration environment and revisions
backend/tests/            Backend API tests
.github/workflows/        Continuous integration
```
