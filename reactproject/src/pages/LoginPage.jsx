import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roles = ['student', 'trainer', 'admin']

export default function LoginPage() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [localError, setLocalError] = useState('')

  const auth = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setLocalError('')

    try {
      if (mode === 'login') {
        await auth.login(email, password)
      } else {
        await auth.register(name, email, password, role)
      }
      navigate('/')
    } catch (error) {
      setLocalError(error.message)
    }
  }

  return (
    <div className="card auth-card">
      <h1>{mode === 'login' ? 'Login' : 'Register'}</h1>
      <p className="help-text">Use one account for training, courses, and job applications.</p>

      <form onSubmit={handleSubmit} className="form-card">
        {mode === 'register' && (
          <label>
            Full name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>

        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        {mode === 'register' && (
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        )}

        <button type="submit" disabled={auth.loading}>
          {auth.loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
        </button>
      </form>

      <div className="toggle-row">
        <span>{mode === 'login' ? 'Need an account?' : 'Already have one?'}</span>
        <button className="link-button" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Register' : 'Login'}
        </button>
      </div>

      {(localError || auth.error) && <div className="toast error">{localError || auth.error}</div>}
      {auth.message && <div className="toast success">{auth.message}</div>}
    </div>
  )
}
