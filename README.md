# DFM Power Bid Intelligence System

AI-based procurement opportunity monitoring and matching platform.

## Overview

This system scans procurement sources, normalizes opportunity data, evaluates relevance for DFM Power using keyword and semantic matching, stores results in MongoDB, and presents them in a React dashboard.

## Tech Stack

- React + TypeScript
- FastAPI
- MongoDB Atlas
- Sentence Transformers
- APScheduler

## Main Features

- SAM.gov opportunity scanning
- Opportunity normalization
- Keyword + semantic relevance scoring
- Match labels and urgency detection
- Opportunity review workflow
- Dashboard and scan management UI
- Settings management
- CSV export
- Scheduled pipeline runs

## Pages

- Dashboard
- Opportunities
- Opportunity Detail
- Settings
- Scan Management

## Backend APIs

- `/api/health`
- `/api/db-test`
- `/api/opportunities`
- `/api/settings`
- `/api/scans/run-sam`
- `/api/matching/run`
- `/api/pipeline/run`
- `/api/dashboard/stats`
- `/api/sources/health`
- `/api/export/opportunities.csv`

## Run Backend

```bash
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment

Backend configuration lives in `backend/.env`.

Frontend configuration lives in `frontend/.env`.

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```
