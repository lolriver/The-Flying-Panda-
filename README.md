# ✈️ Flying Panda Visa Slot Alerts

A mini internal tool to track and manage visa slot alerts. Built with a Node.js/Express backend and a React frontend.

## 🚀 Setup Steps

### Prerequisites
- Node.js installed

### 1. Backend Setup
```bash
cd backend
npm install
node index.js
```
The server will start on `http://localhost:3000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

## 🛠 Design Decisions

- **Architecture**: Separated `backend` and `frontend` for clear concern separation, simulating a real-world full-stack environment.
- **Backend Persistence**: Used **file-based JSON storage** (`data/alerts.json`) instead of a full database (MongoDB/Postgres) to keep setup simple and "mini" while still supporting full CRUD and formatting persistence.
- **Frontend Styling**: **The Flying Panda Theme** - Adopted brand colors (Teal `#00C3AA`, Navy `#011E41`) and typography ('Albert Sans') for a premium, on-brand experience.
- **State Management**: React `useState` and `useEffect` are sufficient for this scale.

## 🤖 AI Usage vs. Human Thought

- **AI Helped With**: 
    - Scaffolding the Express server boilerplate and CORS setup.
    - **UI Theme Match**: Analyzing `theflyingpanda.io` to extract exact hex codes and fonts.
    - Writing the initial React component structure and Axios integration.
- **Human Decisions**:
    - Chose file-system based storage to balance realism with simplicity.
    - Defined the specific Data Model (Country, City, Visa Type, Status).
    - Structured the project into distinct folders.
    - Decided on the specific filtering logic (Country/Status) in the backend.

## 🌟 Improvements for Production

- **Database**: Switch from JSON file to MongoDB or PostgreSQL for thread-safe concurrent writes and scalability.
- **Validation**: Use a library like `zod` or `joi` for robust backend input validation.
- **Authentication**: Add JWT-based login to protect the internal tool.
- **Deployment**: Dockerize both services and deploy to a cloud provider (AWS/DigitalOcean).
