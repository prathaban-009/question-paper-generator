# Run Commands

This document contains the standard commands required to run the Question Paper Generator application locally.

## Backend (FastAPI + Python)

The backend is a Python application built with FastAPI.

1. Navigate to the backend directory:
   cd backend

2. Create a virtual environment (optional but recommended):
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate

3. Install dependencies:
   pip install -r requirements.txt

4. Run the backend server:
   uvicorn app.main:app --reload

## Frontend (React + Vite)

The frontend is a React application bundled with Vite.

1. Navigate to the frontend directory:
   cd frontend

2. Install dependencies:
   npm install

3. Run the development server:
   npm run dev

