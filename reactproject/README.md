# Smart Student Learning & Placement Management System

This frontend is the React app for the Smart Learning project.
It includes student, trainer, and admin flows with course management, assignment submission, and job posting.

## Run the app

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the browser at `http://localhost:5173`

## Project structure

- `src/context/AuthContext.jsx` - authentication state and API helper
- `src/pages` - pages for login, dashboard, courses, assignments, and jobs
- `src/components/ProtectedRoute.jsx` - route guard for logged-in users
- `src/App.jsx` - router and navigation layout

## Notes

- The frontend calls the backend API at `http://localhost:5000/api` by default.
- Use `VITE_API_URL` in a `.env` file to change the API endpoint.
