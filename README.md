# Task Management Application

A simple task management app with Logic/Authentication using Node.js/Express and React.

## Usage

### 1. Backend Setup

navigate to `backend` folder:
```bash
cd backend
npm install
npm run dev
```
The server will start on http://localhost:5000.
SQLite database `database.sqlite` will be created automatically.

### 2. Frontend Setup

navigate to `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
Open the provided URL (usually http://localhost:5173).

## Features

- **Authentication**: Sign up and Login using JWT.
- **Task Management**: Create, Read, Update (Status), Delete tasks.
- **Security**: Passwords hashed with bcrypt, API protected with JWT.
- **Data Isolation**: Users can only see their own tasks.

## API Endpoints

- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task status
- `DELETE /api/tasks/:id` - Delete task

## Tech Stack

- **Backend**: Node.js, Express, SQLite, jsonwebtoken, bcryptjs
- **Frontend**: React, Vite, Axios, React Router, Vanilla CSS
