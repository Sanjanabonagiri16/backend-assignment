# AI Hiring Pipeline - RecruitSmart

An automated recruitment engine that evaluates candidate pitches using Google Gemini (calibrated for 1.5 or 2.5 Flash) and manages a multi-stage hiring pipeline.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

### Setup & Installation

1. **Clone the repository**
2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Add your GEMINI_API_KEY to the .env file
   npm run seed
   npm run dev
   ```
3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 🛠 Tech Stack
- **Backend**: Node.js (Express), TypeScript, SQLite (Sequelize ORM), Google Gemini 1.5 Flash.
- **Frontend**: React (Vite), TypeScript, Framer Motion, Lucide-React.

## 📋 Features
- **Task 1**: AI-powered candidate screening with real LLM evaluation.
- **Task 2**: Multi-stage state machine (Intake -> AI Screen -> Decision Bucket).
- **Task 3**: Recruiter dashboard with role-based filtering and manual overrides.
- **Audit Trail**: Every stage transition and override is logged in the database.

## 🧪 Testing the API
I have provided a comprehensive set of cURL commands to test every endpoint of the pipeline.

**[View cURL Testing Guide](CURL_GUIDE.md)**

## 📄 Evaluation Prompt
The LLM evaluation prompt is located in `backend/src/services/llmService.ts`. It structures the candidate pitch analysis against specific role criteria.
