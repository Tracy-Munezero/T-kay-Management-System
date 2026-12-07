import { privacyUrl, termsUrl } from './LegalPage.jsx'
import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import SignInVerification from '../components/SignInVerification.jsx'
import StaffSidebar from '../components/StaffSidebar.jsx'
import { adminUrl, forgotPasswordUrl, executiveUrl, financeUrl, procurementUrl, salesUrl, signUpUrl, storeUrl } from '../components/PageHeader.jsx'
import '../styles/sign-in.css'

const roles = [
  ['Admin', 'shield'],
  ['Sales Manager', 'truck'],
  ['Procurement Team', 'wallet'],
  ['Store Manager', 'chart'],
  ['Finance Team', 'wallet'],
  ['Management / Executive', 'chart'],
]

export default function SignInPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [role, setRole] = useState('')
  const [verificationEmail, setVerificationEmail] = useState('')
  const workspaceUrl = { Admin: adminUrl, 'Sales Manager': salesUrl, 'Procurement Team': procurementUrl, 'Store Manager': storeUrl, 'Finance Team': financeUrl, 'Management / Executive': executiveUrl }[role]
  const help = useRef(null)
  const emailInput = useRef(null)
  const returning = useRef(false)
  useEffect(() => {
    document.title = 'Sign In | T-Kay Investment Ltd'
  }, [])

  function handleSubmit(event) {
    event.preventDefault()
    const email = event.currentTarget.elements.email.value.trim()
    setPasswordVisible(false)
    setRole(event.currentTarget.elements.role.value)
    setVerificationEmail(email[0] + '••••' + email.slice(email.lastIndexOf('@')))
  }

  useEffect(() => {
    if (!verificationEmail && returning.current) emailInput.current?.focus()
  }, [verificationEmail])

  function returnToSignIn() {
    returning.current = true
    setVerificationEmail('')
  }

  return (
    <main className="signin-layout">
      <StaffSidebar />

      <div className="signin-workspace">
        <header className="signin-top">
          <span><Icon name="shield" /> T-Kay staff workspace</span>
          {verificationEmail
            ? <button type="button" className="text-button" onClick={() => help.current.showModal()}>Need Help?</button>
            : <span>New to T-Kay? <a className="text-button" href={signUpUrl}>Request an Account</a></span>}
        </header>
        {verificationEmail ? (
          <SignInVerification email={verificationEmail} onReturn={returnToSignIn} onVerified={workspaceUrl ? () => window.location.assign(workspaceUrl) : undefined} />
        ) : (
          <section className="card signin-card" aria-labelledby="signin-title">
            <h1 id="signin-title">Preview Sign-In</h1>
            <p>This demo uses sample data. Use a sample email and password to try the sign-in flow.</p>
            <form onSubmit={handleSubmit}>
              <div className="signin-field">
                <label htmlFor="work-email">Work email</label>
                <div className="signin-input">
                  <Icon name="mail" />
                  <input ref={emailInput} id="work-email" name="email" type="email" autoComplete="username" placeholder="you@company.com" required />
                </div>
              </div>
              <div className="signin-field">
                <label htmlFor="password">Password</label>
                <div className="signin-input">
                  <Icon name="lock" />
                  <input id="password" name="password" type={passwordVisible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required />
                  <button type="button" aria-controls="password" onClick={() => setPasswordVisible(!passwordVisible)}><Icon name={passwordVisible ? 'eyeSlash' : 'eye'} />{passwordVisible ? 'Hide' : 'Show'}</button>
                </div>
              </div>
              <div className="signin-options">
                <label><input type="checkbox" name="remember" /> Remember me</label>
                <a className="text-button" href={forgotPasswordUrl}>Forgot Password?</a>
              </div>
              <fieldset className="signin-roles">
                <legend>Login as</legend>
                <div className="signin-role-grid">
                  {roles.map(([role, icon]) => (
                    <label className="signin-role" key={role}>
                      <input type="radio" name="role" value={role} required />
                      <span className="signin-role-content"><span className="signin-role-icon"><Icon name={icon} /></span>{role}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button className="button signin-submit" type="submit">Sign In <Icon name="arrow" /></button>
            </form>
            <div className="signin-request">
              <p>Don't have a staff account?</p>
              <a className="text-button" href={signUpUrl}>Sign up · Request Access</a>
            </div>
          </section>
        )}
        <footer className="signin-footer">
          © 2026 T-Kay Investment Ltd · <a className="text-button" href={privacyUrl}>Privacy</a> · <a className="text-button" href={termsUrl}>Terms</a>
        </footer>
      </div>
      <dialog ref={help} aria-labelledby="verification-help-title">
        <h2 id="verification-help-title">Need Help?</h2>
        <p>Contact your T-Kay support desk for help accessing your staff account.</p>
        <form method="dialog"><button className="button primary" autoFocus>Close</button></form>
      </dialog>
    </main>
  )
}
