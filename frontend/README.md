# TeamDesk frontend

The React/Vite frontend connects to the TeamDesk API. By default, API requests go to `http://localhost:5000/api`.

## Run locally

1. Start the backend from `backend` with `npm run dev`.
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if the API is not at the default URL. Set `VITE_GOOGLE_CLIENT_ID` to your Google OAuth web client ID to enable Google sign-in.
3. Start the frontend from `frontend` with `npm run dev`.

The frontend includes sign-in and password recovery, organization setup and switching, projects, tasks, member invitations and roles, and organization activity. Organization and project permissions are enforced by the API.

Members have a minimal task portal: it shows the project for each task assigned to them, the person who invited them, task descriptions and deadlines, and lets them update task status. Organization owners and admins can view each project roster, enroll organization members in projects, and see who invited each member. Opening an invitation while signed out returns them to that invitation after login or signup.
