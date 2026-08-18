# Question Paper Generator

A full-stack web application designed to help educators dynamically generate, manage, and intelligently distribute question papers based on course syllabuses and course outcomes (COs). The application includes an interactive wizard for manual generation and an intelligent AI auto-distribution engine.

## Tech Stack
* **Frontend**: React, Vite
* **Backend**: FastAPI, Python
* **Database**: MongoDB
* **Deployment**: Docker, Docker Compose

## Features
* **Interactive Question Paper Wizard**: A dynamic, multi-step builder for creating standard university exams.
* **Intelligent Auto-Distribute (AI)**: Automatically maps syllabus units, course outcomes, and knowledge levels evenly across a custom set of sections and questions.
* **Syllabus Manager**: Easily import and map your course code, regulation year, and units for the AI to analyze.
* **Strict Mathematical Validation**: Backend and frontend guardrails ensure the paper's total marks, section marks, and sub-question marks always perfectly align.

## Getting Started

### Prerequisites
* Docker and Docker Compose installed on your machine.
* A `.env` file in the frontend and backend directories (see `.env.example` in each respective folder).

### Running Locally with Docker
The easiest way to get up and running is to use Docker Compose, which spins up the backend, frontend, and database services simultaneously.

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd question-paper-generator
   ```

2. Set up environment variables:
   * Copy `backend/.env.example` to `backend/.env` and fill in any required variables.
   * Copy `frontend/.env.example` to `frontend/.env` and fill in any required variables.

3. Start the services:
   ```bash
   docker-compose up -d
   ```

4. Access the application:
   * Frontend: `http://localhost:5173`
   * Backend API / Swagger Docs: `http://localhost:8000/docs`

### Running Locally for Development (Without Docker)

**Backend:**
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Project Structure
* `/frontend`: Contains all the React/Vite source code.
* `/backend`: Contains the FastAPI application and AI distribution logic.
* `docker-compose.yml`: Root orchestrator for multi-container deployment.
