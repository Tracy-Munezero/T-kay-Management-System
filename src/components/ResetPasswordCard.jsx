import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { signInUrl } from './PageHeader.jsx'

function PasswordInput({ id, label }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="signin-field">
      <label htmlFor={id}>{label}</label>
      <div className="signin-input">
        <input id={id} type={visible ? 'text' : 'password'} autoComplete="new-password" />
        <button type="button" aria-controls={id} aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()} onClick={() => setVisible(!visible)}>
          <Icon name={visible ? 'eyeSlash' : 'eye'} />{visible ? 'Hide' : 'Show'}
        </button>
      </div>
    </div>
  )
}

export default function ResetPasswordCard({ onComplete }) {
  const title = useRef(null)

  useEffect(() => { title.current?.focus() }, [])

  function handleSubmit(event) {
    event.preventDefault()
    onComplete(event.currentTarget.elements.revokeSessions.checked)
  }

  return (
    <section className="card signin-card recovery-card" aria-labelledby="reset-title">
      <span className="signin-role-icon"><Icon name="lock" /></span>
      <h1 id="reset-title" tabIndex={-1} ref={title}>Set a new password</h1>
      <p>Choose a unique password for your staff account. This screen previews the form shown after a reset link is verified.</p>
      <form onSubmit={handleSubmit}>
        <PasswordInput id="new-password" label="New password" />
        <PasswordInput id="confirm-new-password" label="Confirm new password" />
        <div className="signin-options">
          <label><input type="checkbox" name="revokeSessions" defaultChecked /> Sign out all other sessions and revoke trusted devices</label>
        </div>
        <p className="reset-note">Recommended if you suspect someone else has accessed your account.</p>
        <button className="button signin-submit" type="submit">Reset password</button>
      </form>
      <a className="text-button recovery-back" href={signInUrl}><Icon name="back" /> Back to sign-in</a>
    </section>
  )
}
