import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { authenticate } from '../api'

export default function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const registering = mode === 'register'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')

    try {
      await authenticate(
        mode,
        String(fields.get('name')).trim(),
        String(fields.get('password')),
      )
      navigate('/campaigns', { replace: true })
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>{registering ? 'Create account' : 'Log in'}</h1>

      <form onSubmit={submit}>
        <label>
          Username
          <input name="name" autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            minLength={registering ? 6 : undefined}
            required
          />
        </label>
        <button disabled={busy}>
          {busy ? 'Please wait…' : registering ? 'Create account' : 'Log in'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setMode(registering ? 'login' : 'register')
          setError('')
        }}
      >
        {registering ? 'Already have an account? Log in' : 'Create an account'}
      </button>
    </main>
  )
}