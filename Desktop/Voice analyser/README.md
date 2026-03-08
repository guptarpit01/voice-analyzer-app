# Voice Analyser App

An AI-powered web application that analyzes spoken audio to evaluate speaking fluency, clarity, and confidence. The app uses React/Vite for the frontend UI, Node.js/Express for the backend API, and SQLite for user tracking and analysis history.

## Features

- **Audio Recording**: Record your voice directly in the browser.
- **AI Analysis**: Get detailed feedback from Claude (via OpenRouter) on your fluency, clarity, sentence structure, and filler word usage.
- **Authentication**: Create an account, log in, and securely save your past analyses.
- **History Dashboard**: Track your speaking improvement over time.

## Prerequisites

Before running this project, you need:
1. **Node.js** installed on your machine.
2. An **OpenRouter API Key** (for AI analysis).

## Getting Started

Follow these steps to run the project locally on your machine.

### 1. Clone the repository

```bash
git clone https://github.com/guptarpit01/voice-analyzer-app.git
cd voice-analyzer-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Environment Variables

Create a new file named `.env` in the root folder, or copy the example file:

```bash
cp .env.example .env
```

Open the `.env` file and add your actual API keys:

```ini
# OpenRouter API Key for Claude Backend Analysis
OPENROUTER_API_KEY=your_actual_key_here

# A random secret string used for authentication
JWT_SECRET=super_secret_unique_string
```

### 4. Start the Application

Start both the backend API server and the frontend Vite development server concurrently:

```bash
npm run dev
```

The frontend will start at **http://localhost:5173** and the backend will start at **http://localhost:3000**. Open your browser and navigate to `http://localhost:5173` to use the app!

## Tech Stack
- Frontend: React, Vite, TailwindCSS
- Backend: Node.js, Express, SQLite, jsonwebtoken
- AI: OpenRouter (Anthropic Claude)
