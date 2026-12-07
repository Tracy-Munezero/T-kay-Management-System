import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import '../styles/sign-in-verification.css'

const expirySeconds = 300
const resendSeconds = 45
const previewCode = '123456'

function formatTime(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
}

export default function SignInVerification({ email, onReturn, onVerified }) {
  const [code, setCode] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [verified, setVerified] = useState(false)
  const [startedAt, setStartedAt] = useState(Date.now)
  const [elapsed, setElapsed] = useState(0)
  const input = useRef(null)
  const heading = useRef(null)
  const remaining = Math.max(0, expirySeconds - elapsed)
  const resendIn = Math.max(0, resendSeconds - elapsed)

  useEffect(() => {
    input.current?.focus()
  }, [])

  useEffect(() => {
    if (verified) return

    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 250)
    return () => window.clearInterval(timer)
  }, [startedAt, verified])

  useEffect(() => {
    if (verified) heading.current?.focus()
  }, [verified])

  function startEntry() {
    setCode('')
    setInvalid(false)
    input.current?.focus()
  }

  function resend() {
    setStartedAt(Date.now())
    setElapsed(0)
    startEntry()
  }

  function verify(event) {
    event.preventDefault()
    const expired = Date.now() - startedAt >= expirySeconds * 1000
    if (!expired && code === previewCode) {
      if (onVerified) {
        onVerified()
        return
      }
      setCode('')
      setVerified(true)
    } else {
      setInvalid(true)
      heading.current?.focus()
    }
  }

  if (verified) {
    return (
      <div className="recovery-content">
        <section className="card signin-card recovery-card recovery-confirmation" aria-labelledby="verified-title">
          <span className="signin-role-icon"><Icon name="check" /></span>
          <h1 id="verified-title" ref={heading} tabIndex={-1}>Code Verified</h1>
          <p>You’ve completed the sign-in preview. Workspace access requires the authentication service.</p>
          <button className="button signin-submit" type="button" onClick={onReturn}>Back to Sign-In</button>
        </section>
      </div>
    )
  }

  return (
    <div className="recovery-content">
      <section className="card signin-card recovery-card verification-card" aria-labelledby="verification-title">
        <span className="signin-role-icon"><Icon name="shield" /></span>
        <h1 id="verification-title" ref={heading} tabIndex={-1}>{invalid ? 'Let’s Try a New Code' : 'Verify Your Sign-In'}</h1>
        <p>{invalid ? `Complete the security check for ${email}.` : 'Enter the sample verification code to continue. This preview does not send email.'} For this preview, use <strong>{previewCode}</strong>.</p>

        {!invalid && (
          <div className="verification-email">
            <strong>{email}</strong>
            <button className="text-button" type="button" onClick={onReturn}>Change Email · Return to Sign-In</button>
          </div>
        )}

        <form onSubmit={verify}>
          <div className="signin-field">
            <label htmlFor="verification-code">Six-digit verification code</label>
            <div className="verification-entry">
              <input ref={input} id="verification-code" autoComplete="one-time-code" inputMode="numeric"
                value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                required pattern="[0-9]{6}" title="Enter exactly six digits"
                aria-invalid={invalid} aria-describedby={invalid ? 'verification-error' : 'verification-expiry'} />
              <div className="verification-digits" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <span key={index} data-active={index === Math.min(code.length, 5)}>{code[index] || '–'}</span>
                ))}
              </div>
            </div>
            {!invalid && <p className="verification-note" id="verification-expiry">Code expires in <span role="timer">{formatTime(remaining)}</span>. Never share this code.</p>}
          </div>

          {invalid && (
            <div className="recovery-protection verification-error" id="verification-error" role="alert">
              <Icon name="warning" />
              <div><strong>This code is invalid or has expired</strong><p>Request a new code and enter the latest six digits. Your account has not been signed in.</p></div>
            </div>
          )}

          <div className="signin-options">
            <label><input type="checkbox" name="trustDevice" /> Trust this device for 30 days</label>
          </div>

          {invalid ? (
            <>
              <button className="button signin-submit" type="button" onClick={resend}>Resend Verification Code</button>
              <p className="verification-note">A new code replaces earlier codes in the live service. Check your spam folder if it doesn’t arrive.</p>
              <button className="button secondary" type="button" onClick={() => remaining ? startEntry() : resend()}>Verify a New Code</button>
              <button className="text-button verification-change" type="button" onClick={onReturn}>Change Email · Return to Sign-In</button>
            </>
          ) : (
            <>
              <p className="verification-note">Only select this on a private device.</p>
              <button className="button signin-submit" type="submit">Verify and Continue</button>
              <p className="verification-note">Didn’t receive a code? {resendIn
                ? <>Resend in <span role="timer">{formatTime(resendIn)}</span></>
                : <button className="text-button" type="button" onClick={resend}>Resend Verification Code</button>}</p>
              <div className="recovery-protection">
                <Icon name="shield" />
                <div><strong>An extra layer of protection</strong><p>This check confirms it’s you. Your assigned workspace and permissions stay the same.</p></div>
              </div>
            </>
          )}
        </form>
        <button className="text-button recovery-back" type="button" onClick={onReturn}><Icon name="back" /> Back to Sign-In</button>
      </section>
      <p className="recovery-support">Having trouble? Contact your T-Kay support desk.</p>
    </div>
  )
}
