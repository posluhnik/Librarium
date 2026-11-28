import {
  Form, Link, isRouteErrorResponse, useActionData,
  useNavigation, useRouteError,
} from 'react-router'
import { useCurrentUser } from '../AppLayout'

export function field(data: FormData, name: string) {
  return String(data.get(name) ?? '').trim()
}

export function actionError(error: unknown): string {
  if (error instanceof Response) throw error
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export function FormFeedback() {
  const message = useActionData() as string | undefined
  return message ? <p className="error" role="alert">{message}</p> : null
}

export function SubmitButton({ children }: { children: string }) {
  const navigation = useNavigation()
  const busy = navigation.state !== 'idle'

  return (
    <button className="button primary" disabled={busy}>
      {busy ? 'Please wait…' : children}
    </button>
  )
}

type EditorProps = {
  kind: 'campaign' | 'character'
  initial?: { name: string; description: string; race?: string }
  cancelTo: string
}

export function Editor({ kind, initial, cancelTo }: EditorProps) {
  const title = `${initial ? 'Edit' : 'Create'} ${kind}`

  return (
    <section className="page">
      <h1>{title}</h1>

      <Form method="post" className="editor">
        <label>
          Name
          <input
            name="name"
            defaultValue={initial?.name}
            maxLength={250}
            required
            autoFocus
          />
        </label>

        {kind === 'character' && (
          <label>
            Race
            <input name="race" defaultValue={initial?.race} required />
          </label>
        )}

        <label>
          Description
          <textarea
            name="description"
            rows={7}
            defaultValue={initial?.description}
            required
          />
        </label>

        <FormFeedback />

        <div className="actions">
          <Link className="button" to={cancelTo}>Cancel</Link>
          <SubmitButton>{initial ? 'Save changes' : title}</SubmitButton>
        </div>
      </Form>
    </section>
  )
}

export function ProfilePage() {
  const user = useCurrentUser()

  return (
    <section className="page">
      <h1>Profile</h1>
      <dl className="details">
        <dt>Username</dt>
        <dd>{user.name}</dd>
        <dt>User ID</dt>
        <dd className="mono">{user.userId}</dd>
      </dl>
    </section>
  )
}

export function ErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error ? error.message : 'Page not found.'

  return (
    <section className="page">
      <h1>Could not open page</h1>
      <p role="alert">{message}</p>
      <Link to="/campaigns">Back to campaigns</Link>
    </section>
  )
}