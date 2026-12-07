import { titleCase } from '../utils/titleCase.js'
import { privacyUrl, termsUrl } from './LegalPage.jsx'
import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { Brand, signInUrl } from '../components/PageHeader.jsx'
import '../styles/sign-up.css'

const steps = [
  ['userAdd', 'Request your account', 'Use your name and work email to submit a staff access request.'],
  ['shield', 'Administrator review', 'Your administrator approves access and assigns your role and permissions.'],
  ['grid', 'Start in your workspace', 'Once approved, sign in to the tools and information your team needs.'],
]

const help = {
  'ERP support desk': 'Contact your T-Kay workspace administrator for help with your account request.',
}

function PasswordField({ id, label, placeholder, hint }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="signin-field">
      <label htmlFor={id}>{label}</label>
      <div className="signin-input">
        <Icon name="lock" />
        <input id={id} name={id} type={visible ? 'text' : 'password'} autoComplete="new-password" placeholder={placeholder} aria-describedby={hint ? id + '-hint' : undefined} required />
        <button type="button" aria-controls={id} aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()} onClick={() => setVisible(!visible)}>
          <Icon name={visible ? 'eyeSlash' : 'eye'} />{visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {hint && <p className="signup-hint" id={id + '-hint'}>{hint}</p>}
    </div>
  )
}

export default function SignUpPage() {
  const [notice, setNotice] = useState('')
  const [topic, setTopic] = useState('')
  const dialog = useRef(null)

  useEffect(() => {
    document.title = 'Request an Account | T-Kay Investment Ltd'
  }, [])

  function openHelp(title) {
    setTopic(title)
    dialog.current.showModal()
  }

  function handleSubmit(event) {
    event.preventDefault()
    const fields = event.currentTarget.elements
    const password = fields.password.value
    const normalizedPassword = password.toLowerCase()
    const fullName = fields.fullName.value.trim()
    const email = fields.email.value.toLowerCase().trim()

    if (!fullName) {
      setNotice('Enter your full name.')
      fields.fullName.focus()
    } else if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s])[\s\S]{12,}$/.test(password)) {
      setNotice('Use at least 12 characters with uppercase and lowercase letters, a number and a symbol.')
      fields.password.focus()
    } else if (normalizedPassword.includes(fullName.toLowerCase()) || normalizedPassword.includes(email)) {
      setNotice('Choose a password that does not contain your full name or work email.')
      fields.password.focus()
    } else if (password !== fields.confirmPassword.value) {
      setNotice('Your passwords must match.')
      fields.confirmPassword.focus()
    } else {
      setNotice('Account requests are unavailable until this form is connected to the staff approval service.')
    }
  }

  return (
    <main className="signin-layout signup-layout">
      <aside className="signin-sidebar signup-sidebar">
        <Brand href={import.meta.env.BASE_URL} name="T-Kay Integrated" subtitle="Business Platform · AUCA" />
        <div className="signup-intro">
          <span>Your team. Connected.</span>
          <h2>A Better Way to Work Together.</h2>
          <p>Join the T-Kay workspace and bring your daily tasks, documents and decisions together.</p>
          <ol>
            {steps.map(([icon, title, description]) => (
              <li key={title}>
                <span className="signup-step-icon"><Icon name={icon} /></span>
                <div><strong>{title}</strong><p>{description}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="signup-brand-footer">
          <strong>T-Kay Investment Ltd</strong>
          <p>Developed in partnership with AUCA<br />Integrated Business Management Platform</p>
        </div>
      </aside>

      <div className="signin-workspace signup-workspace">
        <header className="signin-top">
          <span><Icon name="shield" /> T-Kay staff workspace</span>
          <span>Already have an account? <a className="text-button" href={signInUrl}>Sign In</a></span>
        </header>
        <section className="card signin-card signup-card" aria-labelledby="signup-title">
          <span className="signup-kicker">Staff account request</span>
          <h1 id="signup-title">Create Your T-Kay Account</h1>
          <p>Request access to your team’s business workspace. Your account will be available after administrator approval.</p>
          <form onSubmit={handleSubmit} onChange={() => setNotice('')}>
            <div className="signin-field">
              <label htmlFor="fullName">Full name</label>
              <div className="signin-input"><Icon name="user" /><input id="fullName" name="fullName" autoComplete="name" placeholder="Enter your full name" required /></div>
            </div>
            <div className="signin-field">
              <label htmlFor="signup-email">Work email</label>
              <div className="signin-input"><Icon name="mail" /><input id="signup-email" name="email" type="email" autoComplete="username" placeholder="you@company.com" required /></div>
            </div>
            <PasswordField id="password" label="Password" placeholder="Create a password" hint="Use at least 12 characters, including uppercase and lowercase letters, a number and a symbol. Avoid your name or work email." />
            <PasswordField id="confirmPassword" label="Confirm password" placeholder="Re-enter your password" />
            <div className="signup-access">
              <Icon name="shield" />
              <div><strong>Administrator-assigned access</strong><p>An administrator reviews your request and assigns your role and permissions after approval.</p></div>
            </div>
            <div className="signup-consent">
              <input type="checkbox" id="signup-consent" required />
              <div><label htmlFor="signup-consent">I agree to the </label><a className="text-button" href={termsUrl} target="_blank" rel="noopener">Terms of Use</a> and <a className="text-button" href={privacyUrl} target="_blank" rel="noopener">Privacy Policy</a> for the T-Kay Integrated Business Management Platform.</div>
            </div>
            <div className="signup-submit">
              <button className="button signin-submit" type="submit">Create Account · Request Access <Icon name="arrow" /></button>
              <p>Submitting a request does not grant immediate access.</p>
              <div role="status">{notice && <p className="signin-notice">{notice}</p>}</div>
            </div>
          </form>
          <p className="signup-return">Already have an approved account? <a className="text-button" href={signInUrl}>Sign In</a></p>
        </section>
        <footer className="signup-footer">
          <span>© 2026 T-Kay Investment Ltd</span>
          <div>
            <a className="text-button" href={privacyUrl} target="_blank" rel="noopener">Privacy Policy</a>
            <button type="button" className="text-button" onClick={() => openHelp('ERP support desk')}>ERP Support Desk</button>
          </div>
        </footer>
      </div>

      <dialog ref={dialog} aria-labelledby="signup-dialog-title">
        <h2 id="signup-dialog-title">{titleCase(topic)}</h2>
        <p>{help[topic]}</p>
        <form method="dialog"><button className="button primary" autoFocus>Close</button></form>
      </dialog>
    </main>
  )
}
