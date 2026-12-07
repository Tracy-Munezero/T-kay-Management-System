import { titleCase } from '../utils/titleCase.js'
import { privacyUrl, termsUrl } from './LegalPage.jsx'
import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import ResetPasswordCard from '../components/ResetPasswordCard.jsx'
import StaffSidebar from '../components/StaffSidebar.jsx'
import { signInUrl } from '../components/PageHeader.jsx'
import '../styles/sign-in.css'
import '../styles/forgot-password.css'

const help = {
  'Need help?': 'Contact your T-Kay support desk for help accessing your staff account.',
}

export default function ForgotPasswordPage() {
  const [showReset, setShowReset] = useState(false)
  const [resetResult, setResetResult] = useState(null)
  const updatedTitle = useRef(null)
  const [maskedEmail, setMaskedEmail] = useState('')
  const [retryAt, setRetryAt] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const confirmationTitle = useRef(null)
  const emailField = useRef(null)
  const returningToForm = useRef(false)
  const [topic, setTopic] = useState('')
  const dialog = useRef(null)

  useEffect(() => {
    document.title = 'Forgot Password | T-Kay Investment Ltd'
  }, [])

  useEffect(() => {
    if (maskedEmail) confirmationTitle.current?.focus()
    else if (returningToForm.current) emailField.current?.focus()
  }, [maskedEmail])

  useEffect(() => {
    if (showReset || !maskedEmail || !retryAt) return

    const interval = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))
      setSecondsLeft(seconds)
      if (seconds === 0) window.clearInterval(interval)
    }, 250)

    return () => window.clearInterval(interval)
  }, [maskedEmail, retryAt, showReset])

  useEffect(() => {
    if (resetResult) updatedTitle.current?.focus()
  }, [resetResult])

  function openHelp(title) {
    setTopic(title)
    dialog.current.showModal()
  }

  function handleSubmit(event) {
    event.preventDefault()
    const email = event.currentTarget.elements.email.value.trim()
    setMaskedEmail(email[0] + '••••' + email.slice(email.lastIndexOf('@')))
    startCountdown()
  }

  function startCountdown() {
    setSecondsLeft(59)
    setRetryAt(Date.now() + 59_000)
  }

  function useDifferentEmail() {
    returningToForm.current = true
    setMaskedEmail('')
    setRetryAt(0)
    setSecondsLeft(0)
  }

  return (
    <main className="signin-layout">
      <StaffSidebar />
      <div className="signin-workspace">
        <header className="signin-top">
          <span><Icon name="shield" /> T-Kay staff workspace</span>
          <button className="text-button" type="button" onClick={() => openHelp('Need help?')}>Need Help?</button>
        </header>

        <div className="recovery-content">
          {resetResult ? (
            <section className="card signin-card recovery-card recovery-confirmation" aria-labelledby="updated-title">
              <span className="signin-role-icon"><Icon name="check" /></span>
              <h1 id="updated-title" ref={updatedTitle} tabIndex={-1}>Password Updated</h1>
              <p>You’ve reached the end of the password reset preview. Your account password is unchanged.</p>
              <div className="recovery-protection">
                <Icon name="shield" />
                <div>
                  <strong>Your account is secure</strong>
                  <p>{resetResult.revokeSessions
                    ? 'You selected the option to sign out other sessions and revoke approvals for trusted devices.'
                    : 'You chose to keep your other sessions and trusted devices.'} A security confirmation email will be available after backend integration.</p>
                </div>
              </div>
              <a className="button signin-submit" href={signInUrl}>Continue to Sign-In</a>
              <p className="recovery-next">You may be asked for a verification code when you sign in. Your assigned role and workspace stay the same.</p>
            </section>
          ) : showReset ? (
            <ResetPasswordCard onComplete={(revokeSessions) => setResetResult({ revokeSessions })} />
          ) : maskedEmail ? (
            <section className="card signin-card recovery-card recovery-confirmation" aria-labelledby="confirmation-title">
              <span className="signin-role-icon"><Icon name="mailTracking" /></span>
              <h1 id="confirmation-title" ref={confirmationTitle} tabIndex={-1}>Check Your Inbox</h1>
              <p>When email delivery is connected, we’ll send a password reset link if an account matches the address you entered.</p>
              <p className="recovery-email"><strong>Email entered: {maskedEmail}</strong></p>
              <div className="recovery-protection">
                <Icon name="shield" />
                <div>
                  <button type="button" className="text-button" onClick={() => setShowReset(true)}>Follow the Link in Your Email</button>
                  <p>Reset links are designed for single use and expire after 30 minutes. This screen appears for any valid email address.</p>
                </div>
              </div>
              <p className="recovery-next">Check your spam folder if you’re expecting a reset email. A newer reset link replaces any earlier one.</p>
              <p className="recovery-preview">Preview only. Email delivery is unavailable.</p>
              {secondsLeft > 0 ? (
                <p className="recovery-countdown">You can request another link in <span role="timer">00:{String(secondsLeft).padStart(2, '0')}</span>.</p>
              ) : (
                <button className="text-button recovery-countdown" type="button" onClick={startCountdown}>Request Another Link</button>
              )}
              <a className="button signin-submit" href={signInUrl}>Back to Login</a>
              <button className="text-button recovery-back" type="button" onClick={useDifferentEmail}><Icon name="back" /> Use a Different Email</button>
            </section>
          ) : (
            <section className="card signin-card recovery-card" aria-labelledby="recovery-title">
              <span className="signin-role-icon"><Icon name="key" /></span>
              <h1 id="recovery-title">Forgot Your Password?</h1>
              <p>Enter the work email linked to your staff account to request password reset instructions.</p>
              <form onSubmit={handleSubmit}>
                <div className="signin-field">
                  <label htmlFor="recovery-email">Work email</label>
                  <div className="signin-input">
                    <input id="recovery-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" aria-describedby="recovery-hint" required ref={emailField} />
                  </div>
                  <p id="recovery-hint">Use your registered work email.</p>
                </div>
                <button className="button signin-submit" type="submit">Send Reset Link</button>
              </form>
              <div className="recovery-protection">
                <Icon name="shield" />
                <div>
                  <strong>Your access stays protected</strong>
                  <p>Your assigned role and permissions stay the same after a password reset.</p>
                </div>
              </div>
              <a className="text-button recovery-back" href={signInUrl}><Icon name="back" /> Back to Sign-In</a>
            </section>
          )}
          <p className="recovery-support">Having trouble? Contact your T-Kay support desk.</p>
        </div>

        <footer className="signin-footer">
          © 2026 T-Kay Investment Ltd · <a className="text-button" href={privacyUrl}>Privacy</a> · <a className="text-button" href={termsUrl}>Terms</a>
        </footer>
      </div>
      <dialog ref={dialog} aria-labelledby="recovery-dialog-title">
        <h2 id="recovery-dialog-title">{titleCase(topic)}</h2>
        <p>{help[topic]}</p>
        <form method="dialog"><button className="button primary" autoFocus>Close</button></form>
      </dialog>
    </main>
  )
}
