import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const recommendedJobs = [
  {
    title: 'Front-end Developer',
    company: 'Tech Works',
    description: 'Build polished user interfaces using React, HTML, and CSS for modern web applications.',
  },
  {
    title: 'Learning Experience Designer',
    company: 'SkillForge',
    description: 'Create engaging course experiences and curriculum plans for learners across multiple tracks.',
  },
  {
    title: 'Placement Coordinator',
    company: 'CareerBridge',
    description: 'Help students connect with employers and manage job applications in a professional workflow.',
  },
]

export default function JobsPage() {
  const auth = useAuth()
  const [jobs, setJobs] = useState([])
  const [myJobs, setMyJobs] = useState([])
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [description, setDescription] = useState('')
  const [eligibleRoles, setEligibleRoles] = useState(['student'])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadJobs() {
      setLoading(true)
      setError('')
      try {
        const [jobList, myJobList] = await Promise.all([
          auth.authFetch('/jobs'),
          auth.authFetch('/jobs/my'),
        ])
        setJobs(jobList)
        setMyJobs(myJobList)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadJobs()
  }, [auth])

  function handleRoleToggle(role) {
    setEligibleRoles((current) =>
      current.includes(role) ? current.filter((item) => item !== role) : [...current, role],
    )
  }

  async function handleCreate(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!title.trim() || !company.trim()) {
      setError('Title and company are required.')
      return
    }

    try {
      await auth.authFetch('/jobs', {
        method: 'POST',
        body: JSON.stringify({ title, company, description, eligibleRoles }),
      })
      setTitle('')
      setCompany('')
      setDescription('')
      setEligibleRoles(['student'])
      setMessage('Job posted successfully.')
      const [jobList, myJobList] = await Promise.all([
        auth.authFetch('/jobs'),
        auth.authFetch('/jobs/my'),
      ])
      setJobs(jobList)
      setMyJobs(myJobList)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleApply(jobId) {
    setError('')
    setMessage('')

    try {
      await auth.authFetch(`/jobs/${jobId}/apply`, { method: 'POST' })
      setMessage('Applied to job successfully.')
      const [jobList, myJobList] = await Promise.all([
        auth.authFetch('/jobs'),
        auth.authFetch('/jobs/my'),
      ])
      setJobs(jobList)
      setMyJobs(myJobList)
    } catch (err) {
      setError(err.message)
    }
  }

  const userId = auth.user._id || auth.user.id

  function hasApplied(job) {
    return job.applicants?.some((applicant) => applicant.student === userId)
  }

  function applicationFor(job) {
    return job.applicants?.find((applicant) => applicant.student === userId)
  }

  const isRecruiter = auth.user.role === 'trainer' || auth.user.role === 'admin'

  return (
    <div className="card page-card">
      <div className="hero-grid">
        <div>
          <h2>Job Portal</h2>
          <p className="help-text">
            Discover open positions, manage postings, and track job applications in one polished experience.
          </p>
        </div>
        <div className="job-summary-grid">
          <div className="stat-card">
            <p>Open jobs</p>
            <strong>{jobs.length}</strong>
          </div>
          <div className="stat-card">
            <p>{isRecruiter ? 'Your postings' : 'Your applications'}</p>
            <strong>{myJobs.length}</strong>
          </div>
          <div className="stat-card">
            <p>Eligible role</p>
            <strong>{auth.user.role}</strong>
          </div>
        </div>
      </div>

      {isRecruiter && (
        <form className="form-card" onSubmit={handleCreate}>
          <h3>Post a new job</h3>
          <label>
            Job title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Company
            <input value={company} onChange={(e) => setCompany(e.target.value)} required />
          </label>
          <label>
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <div className="roles-row">
            <span>Eligible roles:</span>
            {['student', 'trainer', 'admin'].map((role) => (
              <label key={role} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={eligibleRoles.includes(role)}
                  onChange={() => handleRoleToggle(role)}
                />
                {role}
              </label>
            ))}
          </div>
          <button type="submit">Post Job</button>
        </form>
      )}

      {loading ? (
        <p>Loading jobs...</p>
      ) : (
        <div className="section-grid">
          <div className="card preview-card">
            <div className="section-header">
              <div>
                <h3>Open positions</h3>
                <p className="help-text">Browse the latest opportunities and apply to the roles that match your profile.</p>
              </div>
              <span className="badge">{jobs.length}</span>
            </div>
            {jobs.length ? (
              <div className="preview-grid">
                {jobs.map((job) => (
                  <div key={job._id || job.id} className="item-card">
                    <h4>{job.title}</h4>
                    <p>{job.company}</p>
                    <p>{job.description || 'No description yet.'}</p>
                    <p className="meta">Eligible: {job.eligibleRoles?.join(', ') || 'All roles'}</p>
                    <p className="meta">Posted by: {job.postedBy?.name || job.postedBy?.email}</p>
                    {auth.user.role === 'student' ? (
                      <button disabled={hasApplied(job)} onClick={() => handleApply(job._id || job.id)}>
                        {hasApplied(job) ? 'Applied' : 'Apply'}
                      </button>
                    ) : (
                      <p className="meta">Applicants: {job.applicants?.length ?? 0}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="preview-guidance">
                <p className="help-text">No job postings are live yet. Explore these sample career tracks while your team adds roles.</p>
                <div className="preview-grid">
                  {recommendedJobs.map((job) => (
                    <div key={job.title} className="item-card">
                      <h4>{job.title}</h4>
                      <p>{job.company}</p>
                      <p>{job.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card preview-card">
            <div className="section-header">
              <div>
                <h3>{isRecruiter ? 'My job postings' : 'My applications'}</h3>
                <p className="help-text">Monitor your active submissions or the roles you are responsible for.</p>
              </div>
              <span className="badge">{myJobs.length}</span>
            </div>
            {myJobs.length ? (
              <div className="preview-grid">
                {myJobs.map((job) => {
                  const application = applicationFor(job)
                  return (
                    <div key={job._id || job.id} className="item-card">
                      <h4>{job.title}</h4>
                      <p>{job.company}</p>
                      <p>{job.description || 'No description yet.'}</p>
                      {isRecruiter ? (
                        <p className="meta">Applicants: {job.applicants?.length ?? 0}</p>
                      ) : (
                        <>
                          <p className="meta">Status: {application?.status || 'applied'}</p>
                          <p className="meta">Applied: {application?.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'Now'}</p>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="help-text">
                {isRecruiter
                  ? 'You have not posted any jobs yet. Use the form above to publish a new opportunity.'
                  : 'You have no applications yet. Apply to a job above to start your career journey.'}
              </p>
            )}
          </div>
        </div>
      )}

      {message && <div className="toast success">{message}</div>}
      {error && <div className="toast error">{error}</div>}
    </div>
  )
}
