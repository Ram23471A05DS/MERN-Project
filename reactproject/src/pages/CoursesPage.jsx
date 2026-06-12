import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const recommendedCourses = [
  {
    title: 'Full Stack Career Path',
    description: 'Build web applications with React, Node.js, and MongoDB while following a full stack project workflow.',
  },
  {
    title: 'UI/UX Foundations',
    description: 'Learn design best practices, wireframing, and polished user interfaces for modern web apps.',
  },
  {
    title: 'Professional Development',
    description: 'Improve communication, productivity, and job readiness with practical learning modules.',
  },
]

export default function CoursesPage() {
  const auth = useAuth()
  const [courses, setCourses] = useState([])
  const [myCourses, setMyCourses] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      setError('')
      setMessage('')
      try {
        const [all, mine] = await Promise.all([
          auth.authFetch('/courses'),
          auth.authFetch('/courses/my'),
        ])
        setCourses(all)
        setMyCourses(mine)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [auth])

  async function handleCreate(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!title.trim()) {
      setError('Course title is required.')
      return
    }

    try {
      await auth.authFetch('/courses', {
        method: 'POST',
        body: JSON.stringify({ title, description }),
      })
      setTitle('')
      setDescription('')
      setMessage('Course created successfully.')
      const updated = await auth.authFetch('/courses')
      const mine = await auth.authFetch('/courses/my')
      setCourses(updated)
      setMyCourses(mine)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleEnroll(courseId) {
    setError('')
    setMessage('')

    try {
      await auth.authFetch(`/courses/${courseId}/enroll`, { method: 'POST' })
      setMessage('Enrolled successfully.')
      const [updatedCourses, mine] = await Promise.all([
        auth.authFetch('/courses'),
        auth.authFetch('/courses/my'),
      ])
      setCourses(updatedCourses)
      setMyCourses(mine)
    } catch (err) {
      setError(err.message)
    }
  }

  const enrolledIds = new Set(myCourses.map((course) => course._id || course.id))

  return (
    <div className="card page-card">
      <h2>Course Catalog</h2>
      <p className="help-text">See all courses and enroll if you are a student. Trainers and admins can create courses.</p>

      <div className="section-grid">
        <div className="card preview-card">
          <div className="section-header">
            <div>
              <h3>Your courses</h3>
              <p className="help-text">Courses you are enrolled in or managing.</p>
            </div>
            <span className="badge">{myCourses.length}</span>
          </div>
          {myCourses.length ? (
            <div className="preview-grid">
              {myCourses.map((course) => (
                <div key={course._id || course.id} className="item-card">
                  <h4>{course.title}</h4>
                  <p>{course.description || 'No description yet.'}</p>
                  <p className="meta">Trainer: {course.trainer?.name || course.trainer?.email || 'TBA'}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="help-text">You are not enrolled in any courses yet. Choose a course below to get started.</p>
          )}
        </div>

        {auth.user.role !== 'student' && (
          <form className="form-card" onSubmit={handleCreate}>
            <h3>Create a new course</h3>
            <label>
              Title
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </label>
            <label>
              Description
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <button type="submit">Create Course</button>
          </form>
        )}
      </div>

      {loading ? (
        <p>Loading courses...</p>
      ) : (
        <>
          <div className="list-grid">
            {courses.map((course) => {
              const id = course._id || course.id
              const enrolled = enrolledIds.has(id)
              return (
                <div key={id} className="card item-card">
                  <h3>{course.title}</h3>
                  <p>{course.description || 'No description yet.'}</p>
                  <p className="meta">Trainer: {course.trainer?.name || course.trainer?.email || 'TBA'}</p>
                  {auth.user.role === 'student' ? (
                    <button disabled={enrolled} onClick={() => handleEnroll(id)}>
                      {enrolled ? 'Enrolled' : 'Enroll'}
                    </button>
                  ) : (
                    <p className="meta">Students: {course.students?.length ?? 0}</p>
                  )}
                </div>
              )
            })}
          </div>

          {courses.length === 0 && (
            <div className="card preview-card">
              <div className="section-header">
                <div>
                  <h3>Suggested learning paths</h3>
                  <p className="help-text">While courses are being added, these are the types of programs this platform supports.</p>
                </div>
              </div>
              <div className="preview-grid">
                {recommendedCourses.map((course) => (
                  <div key={course.title} className="item-card">
                    <h4>{course.title}</h4>
                    <p>{course.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {error && <div className="toast error">{error}</div>}
      {message && <div className="toast success">{message}</div>}
    </div>
  )
}
