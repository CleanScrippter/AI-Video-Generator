# AI-Video-Generator

An AI-powered application that generates videos using custom avatars and scripts. The platform utilizes OpenAI for avatar processing/generation, LTX for video synthesis, and Supabase for database and storage management.

## Project Structure

The project is divided into two main components:
- `Backend/`: Node.js and Express-based API server that communicates with our AI integrations and Supabase.
- `Frontend/`: React application built with Vite for providing a clean UI to users.

## Prerequisites

- Node.js (v18 or higher recommended)
- NPM or Yarn
- Supabase Account and Project
- OpenAI API Key
- LTX API Key

---

## Backend Setup & Configuration

The backend is an Express application that manages authentication, avatar creations, and video generation processes.

### 1. Install Dependencies
Navigate into the backend directory and install the necessary packages:
```bash
cd Backend
npm install
```

### 2. Environment Variables Configuration
The backend requires several context variables to connect to third-party services.
Create a `.env` file in the `Backend` directory based on the `.env.example` file:

```bash
# Backend/.env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_api_key
LTX_API_KEY=your_ltx_api_key
```

- **SUPABASE_URL** & **SUPABASE_SERVICE_ROLE_KEY**: Obtain these from your Supabase Project Settings -> API.
- **JWT_SECRET**: Any secure, random string used to sign JWT tokens.
- **OPENAI_API_KEY**: Provide your OpenAI API key for avatar processing.
- **LTX_API_KEY**: Provide your LTX API key for video generation.

### 3. Database Setup (Supabase)
Run the SQL queries provided in the root `schema.sql` file within your Supabase SQL Editor to create the required tables:
- `AIVideoUsers`
- `Avatars`
- `Videos`

**Storage Buckets:**
You must manually create two public storage buckets in your Supabase dashboard to store generated assets:
- `avatars`
- `videos`

### 4. Running the Server
Start the backend Express server:
```bash
node src/server.js
```
The server will run on `http://localhost:5000` (or whichever port you define in your `.env` file).

---

## Frontend Setup & Configuration

The frontend is a React client built on top of Vite.

### 1. Install Dependencies
Navigate into the frontend directory and install the necessary packages:
```bash
cd Frontend
npm install
```

### 2. Running the Client App
Start the Vite development server:
```bash
npm run dev
```
Use the localhost link provided by Vite (usually `http://localhost:5173`) to view the application in your browser.

---

## API Endpoints Overview

The backend exposes the following primary API routes (base URL defaults to `http://localhost:5000`):

- **Authentication Endpoints** (`/api/auth/*`)
  - Login, Sign Up, and issue JWTs for authenticated sessions.
  
- **Avatars Endpoints** (`/api/avatars/*`)
  - Handle uploading, AI transformation through OpenAI, saving details to Supabase `Avatars` table, and uploading image buffers to the `avatars` Supabase Bucket.

- **Videos Endpoints** (`/api/videos/*`)
  - Takes a script and an `avatar_id` to generate an AI Video using LTX integrations.
  - Updates status values (`processing`, `completed`) in the `Videos` database table.
  - Retrieves completed video URLs from the `videos` Supabase Bucket.
