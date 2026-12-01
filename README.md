# Global Delivery Management

- `backend/`  Node.js + Express + PostgreSQL API. Table schema in `backend/db/schema.js`.
- `frontend/` React (Vite) UI.
- `.env` (project root, git-ignored; copy `.env.example`) holds the database credentials and ports.

## Run
```
npm run install:all     # first time only
npm start               # API on :3000, UI on :5173
```
Or separately: `cd backend && npm start` and `cd frontend && npm start`. Open http://localhost:5173.

The backend creates the tables on start; the sample data is saved to Postgres on first load.
The database named in `DB_NAME` must already exist.
