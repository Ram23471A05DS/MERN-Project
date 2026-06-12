import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CoursesPage from './pages/CoursesPage'
import AssignmentsPage from './pages/AssignmentsPage'
import JobsPage from './pages/JobsPage'
import './App.css'

function PublicRoute({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/" replace /> : children
}

function AppContent() {
  const auth = useAuth()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Smart Learning</div>

        {auth.user && (
          <nav className="nav-links">
            <NavLink to="/">Dashboard</NavLink>
            <NavLink to="/courses">Courses</NavLink>
            <NavLink to="/assignments">Assignments</NavLink>
            <NavLink to="/jobs">Jobs</NavLink>
          </nav>
        )}

        <div className="topbar-actions">
          {auth.user ? (
            <button className="secondary" onClick={auth.logout}>Logout</button>
          ) : (
            <NavLink className="link-button" to="/login">Login</NavLink>
          )}
        </div>
      </header>

      <main className="page-body">
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
          <Route path="/assignments" element={<ProtectedRoute><AssignmentsPage /></ProtectedRoute>} />
          <Route path="/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  )
}
