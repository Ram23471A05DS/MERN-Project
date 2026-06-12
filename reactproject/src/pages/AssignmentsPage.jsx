import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function AssignmentsPage() {
  const auth = useAuth()
  const [assignments, setAssignments] = useState([])
  const [courses, setCourses] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [courseId, setCourseId] = useState('')
  const [answer, setAnswer] = useState('')
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        const [assignmentsData, courseData] = await Promise.all([
          auth.authFetch('/assignments'),
          auth.authFetch('/courses/my'),
        ])
        setAssignments(assignmentsData)
        setCourses(courseData)
        if (courseData[0]) {
          setCourseId(courseData[0]._id || courseData[0].id)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [auth])

  async function handleCreate(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!courseId || !title.trim()) {
      setError('Course and title are required.')
      return
    }

    try {
      await auth.authFetch('/assignments', {
        method: 'POST',
        body: JSON.stringify({ courseId, title, description, dueDate }),
      })
      setTitle('')
      setDescription('')
      setDueDate('')
      setMessage('Assignment created.')
      setAssignments(await auth.authFetch('/assignments'))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!selectedAssignment || !answer.trim()) {
      setError('Choose an assignment and enter your answer.')
      return
    }

    try {
      await auth.authFetch(`/assignments/${selectedAssignment}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answer }),
      })
      setAnswer('')
      setMessage('Assignment submitted.')
      setAssignments(await auth.authFetch('/assignments'))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleGrade(assignmentId, studentId) {
    const grade = prompt('Enter grade for this student (for example A+, B, 90)')
    if (!grade) {
      return
    }

    try {
      await auth.authFetch(`/assignments/${assignmentId}/grade`, {
        method: 'PUT',
        body: JSON.stringify({ studentId, grade }),
      })
      setMessage('Submission graded.')
      setAssignments(await auth.authFetch('/assignments'))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="card page-card">
      <h2>Assignments</h2>
      <p className="help-text">Create assignments, submit work, and see progress for your role.</p>

      {auth.user.role !== 'student' && (
        <form className="form-card" onSubmit={handleCreate}>
          <h3>Create assignment</h3>
          <label>
            Course
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((course) => (
                <option key={course._id || course.id} value={course._id || course.id}>{course.title}</option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label>
            Due date
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
          <button type="submit">Create Assignment</button>
        </form>
      )}

      {auth.user.role === 'student' && (
        <form className="form-card" onSubmit={handleSubmit}>
          <h3>Submit assignment</h3>
          <label>
            Assignment
            <select value={selectedAssignment || ''} onChange={(e) => setSelectedAssignment(e.target.value)} required>
              <option value="">Select assignment</option>
              {assignments.map((assignment) => (
                <option key={assignment._id || assignment.id} value={assignment._id || assignment.id}>
                  {assignment.title} ({assignment.course?.title})
                </option>
              ))}
            </select>
          </label>
          <label>
            Answer
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} required />
          </label>
          <button type="submit">Submit</button>
        </form>
      )}

      {loading ? (
        <p>Loading assignments...</p>
      ) : (
        <div className="list-grid">
          {assignments.map((assignment) => (
            <div key={assignment._id || assignment.id} className="card item-card">
              <h3>{assignment.title}</h3>
              <p>{assignment.description || 'No description.'}</p>
              <p className="meta">Course: {assignment.course?.title}</p>
              <p className="meta">Due: {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No due date'}</p>
              {assignment.submissions.length > 0 && (
                <div className="submission-list">
                  <strong>Submissions:</strong>
                  {assignment.submissions.map((submission) => (
                    <div key={submission.student} className="submission-item">
                      <span>{submission.student.name || submission.student.email}</span>
                      <span>Status: {submission.status}</span>
                      <span>Grade: {submission.grade || '—'}</span>
                      {auth.user.role !== 'student' && submission.status === 'pending' && (
                        <button type="button" onClick={() => handleGrade(assignment._id || assignment.id, submission.student)}>
                          Grade
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {error && <div className="toast error">{error}</div>}
      {message && <div className="toast success">{message}</div>}
    </div>
  )
}
