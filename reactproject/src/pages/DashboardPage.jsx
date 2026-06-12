import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ courses: 0, myCourses: 0, assignments: 0, jobs: 0, users: 0 })
  const [allCourses, setAllCourses] = useState([])
  const [myCourses, setMyCourses] = useState([])
  const [assignments, setAssignments] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      setError('')
      setMessage('')
      try {
        const [coursesData, myCoursesData, assignmentsData, jobsData] = await Promise.all([
          auth.authFetch('/courses'),
          auth.authFetch('/courses/my'),
          auth.authFetch('/assignments'),
          auth.authFetch('/jobs'),
        ])
        const usersData = auth.user.role === 'admin' ? await auth.authFetch('/users') : []

        setAllCourses(coursesData)
        setMyCourses(myCoursesData)
        setAssignments(assignmentsData)
        setJobs(jobsData)
        setStats({
          courses: coursesData.length,
          myCourses: myCoursesData.length,
          assignments: assignmentsData.length,
          jobs: jobsData.length,
          users: usersData.length,
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [auth])

  async function handleEnroll(courseId) {
    setError('')
    setMessage('')
    try {
      await auth.authFetch(`/courses/${courseId}/enroll`, { method: 'POST' })
      const updatedMyCourses = await auth.authFetch('/courses/my')
      setMyCourses(updatedMyCourses)
      setStats((prev) => ({ ...prev, myCourses: updatedMyCourses.length }))
      setMessage('Enrollment successful. Check your enrolled courses below.')
    } catch (err) {
      setError(err.message)
    }
  }

  const enrolledIds = new Set(myCourses.map((course) => course._id || course.id))

  return (
    <div className="card dashboard-card">
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome back, {auth.user?.name || auth.user?.email}</h1>
          <p className="help-text">
            Role: <strong>{auth.user.role}</strong>. Use this dashboard to review courses, track assignments, and explore job opportunities.
          </p>
        </div>
        <div className="dashboard-actions">
          <button type="button" onClick={() => navigate('/courses')}>Courses</button>
          <button type="button" onClick={() => navigate('/assignments')}>Assignments</button>
          <button type="button" onClick={() => navigate('/jobs')}>Jobs</button>
        </div>
      </div>

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <p>Total courses</p>
              <strong>{stats.courses}</strong>
            </div>
            <div className="stat-card">
              <p>Enrolled courses</p>
              <strong>{stats.myCourses}</strong>
            </div>
            <div className="stat-card">
              <p>Assignments</p>
              <strong>{stats.assignments}</strong>
            </div>
            <div className="stat-card">
              <p>Job postings</p>
              <strong>{stats.jobs}</strong>
            </div>
            {auth.user.role === 'admin' && (
              <div className="stat-card">
                <p>System users</p>
                <strong>{stats.users}</strong>
              </div>
            )}
          </div>

          <div className="section-grid">
            <div className="card preview-card">
              <div className="section-header">
                <div>
                  <h2>Enrolled courses</h2>
                  <p className="help-text">Quick glance at the courses you are currently enrolled in.</p>
                </div>
                <span className="badge">{stats.myCourses} active</span>
              </div>
              {myCourses.length ? (
                <div className="preview-grid">
                  {myCourses.slice(0, 3).map((course) => (
                    <div key={course._id || course.id} className="item-card">
                      <h3>{course.title}</h3>
                      <p>{course.description || 'No description available.'}</p>
                      <p className="meta">Trainer: {course.trainer?.name || course.trainer?.email || 'TBA'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="help-text">You have not enrolled in any courses yet. Visit the Courses page to join a learning path.</p>
              )}
            </div>

            <div className="card preview-card">
              <div className="section-header">
                <div>
                  <h2>Featured courses</h2>
                  <p className="help-text">Explore the latest programs available to your role.</p>
                </div>
                <span className="badge">{stats.courses} total</span>
              </div>
              {allCourses.length ? (
                <div className="preview-grid">
                  {allCourses.slice(0, 3).map((course) => {
                    const id = course._id || course.id
                    const enrolled = enrolledIds.has(id)
                    const isStudent = auth.user.role === 'student'
                    return (
                      <div key={id} className="item-card">
                        <h3>{course.title}</h3>
                        <p>{course.description || 'No description available.'}</p>
                        <p className="meta">Trainer: {course.trainer?.name || course.trainer?.email || 'TBA'}</p>
                        {isStudent && (
                          <button
                            type="button"
                            className={enrolled ? 'secondary' : ''}
                            disabled={enrolled}
                            onClick={() => handleEnroll(id)}
                          >
                            {enrolled ? 'Enrolled' : 'Enroll'}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="help-text">No courses are available yet. Ask your trainer or admin to add new programs.</p>
              )}
            </div>
          </div>

          <div className="section-grid">
            <div className="card preview-card">
              <div className="section-header">
                <div>
                  <h2>Recent assignments</h2>
                  <p className="help-text">Track your latest assignments and stay on top of upcoming deadlines.</p>
                </div>
                <span className="badge">{stats.assignments} total</span>
              </div>
              {assignments.length ? (
                <div className="preview-grid">
                  {assignments.slice(0, 3).map((assignment) => (
                    <div key={assignment._id || assignment.id} className="item-card">
                      <h3>{assignment.title}</h3>
                      <p className="meta">Course: {assignment.course?.title || 'Unknown course'}</p>
                      <p className="meta">Due: {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No due date'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="help-text">No assignments are available yet. Check the Assignments page for your next task.</p>
              )}
            </div>

            <div className="card preview-card">
              <div className="section-header">
                <div>
                  <h2>Open job postings</h2>
                  <p className="help-text">Browse the latest career opportunities available for your role.</p>
                </div>
                <span className="badge">{stats.jobs} total</span>
              </div>
              {jobs.length ? (
                <div className="preview-grid">
                  {jobs.slice(0, 3).map((job) => (
                    <div key={job._id || job.id} className="item-card">
                      <h3>{job.title}</h3>
                      <p>{job.company}</p>
                      <p className="meta">Eligible: {job.eligibleRoles?.join(', ') || 'All roles'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="help-text">No job postings are live yet. Visit the Jobs page to view or create opportunities.</p>
              )}
            </div>
          </div>
        </>
      )}

      {message && <div className="toast success">{message}</div>}
      {error && <div className="toast error">{error}</div>}
    </div>
  )
}
