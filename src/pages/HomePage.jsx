import { titleCase } from '../utils/titleCase.js'
import { privacyUrl, termsUrl } from './LegalPage.jsx'
import { useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import PageHeader, { Brand, navigation, signInUrl, signUpUrl } from '../components/PageHeader.jsx'

const modules = [
  ['Sales', 'Quotations, invoices and payments.', 'sales'],
  ['Purchases', 'Supplier orders and approvals.', 'truck'],
  ['Inventory', 'Live stock, valuation and transfers.', 'inventory'],
  ['Expenses', 'Spend, budgets and approvals.', 'expenses'],
  ['Customers', 'Relationships, balances and activity.', 'customers'],
  ['Reporting', 'Accurate statements and exports.', 'reporting'],
  ['Analytics', 'Trends, segments and forecasts.', 'analytics'],
]
const metrics = [
  ['7', 'connected core modules'],
  ['99.9%', 'target availability'],
  ['< 5 min', 'to current insight'],
  ['100%', 'auditable actions'],
]
const steps = ['Capture demand', 'Reserve & dispatch', 'Collect & reconcile', 'Review & improve']
const outcomes = ['Reduce leakage', 'Speed decisions', 'Strengthen service', 'Scale responsibly']
const securityFeatures = [
  'Role-based permissions', 'Two-factor readiness', 'Authentication logs',
  'Session controls', 'Approval workflows', 'Encrypted backups',
]
const permissions = [
  ['Sales orders', 'Create · Read · Update · Approve'],
  ['Customers', 'Create · Read · Update'],
  ['Reports', 'Read'],
]
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
const barHeights = [36, 44, 50, 58, 64, 76, 84, 92, 100]

function SectionHeading({ badge, title, children }) {
  return (
    <div className="section-heading">
      <span className="badge">{badge}</span>
      <h2>{titleCase(title)}</h2>
      <p>{children}</p>
    </div>
  )
}

function Reporting() {
  return (
    <section className="section reporting" aria-labelledby="report-title">
      <div className="container">
        <div className="section-heading centered">
          <span className="badge">Real-time reporting</span>
          <h2 id="report-title">Move from Records to Answers Before Month-End.</h2>
          <p>Compare periods and drill into the operational details behind every number.</p>
        </div>
        <div className="report-grid">
          <figure className="card chart">
            <figcaption><strong>Revenue &amp; gross profit</strong><small>Jan–Sep 2026 · RWF 382.6M revenue</small></figcaption>
            <div className="chart-grid" role="img" aria-label="Illustrative monthly bars increasing from January through September">
              {months.map((month, index) => (
                <div className="chart-column" key={month}>
                  <span className="bar" style={{ '--bar-height': barHeights[index] + '%' }} />
                  <small>{month}</small>
                </div>
              ))}
            </div>
          </figure>
          <div className="report-insights">
            <div className="card dark"><small>Strongest category</small><strong>Food &amp; household · 42%</strong></div>
            <div className="card"><small>Inventory signal</small><strong>7 items below reorder</strong></div>
            <div className="card"><small>Collection focus</small><strong>RWF 12.8M due</strong></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  const dialog = useRef(null)
  const [dialogTitle, setDialogTitle] = useState('')
  const openDialog = (title) => {
    setDialogTitle(title)
    dialog.current.showModal()
  }
  const accountButtons = (signInLabel = 'Sign in') => (
    <div className="actions">
      <a className="button primary" href={signUpUrl}>Get Started <Icon name="arrow" /></a>
      <a className="button secondary" href={signInUrl}>{signInLabel === 'Sign in securely' && <Icon name="lock" />}{signInLabel === 'Sign in securely' ? 'Sign In Securely' : 'Sign In'}</a>
    </div>
  )

  return (
    <div id="top">
      <PageHeader />
      <main>
        <section className="hero">
          <div className="container hero-layout">
            <div className="hero-copy">
              <span className="badge">One connected business system</span>
              <h1>Run Every Part of Your Business with Clarity.</h1>
              <p>A secure platform for sales, purchases, inventory, expenses, customers, reporting and analytics—built for disciplined growth in Rwanda.</p>
              {accountButtons('Sign in securely')}
              <small className="hero-note">Role-based access · Audit-ready records · Encrypted backups</small>
            </div>
            <div className="hero-visual">
              <img src={import.meta.env.BASE_URL + 'images/warehouse.jpg'} alt="Colleagues reviewing a tablet in a warehouse" />
              <div className="overview">
                <strong>September overview</strong>
                <small>Updated 2 minutes ago</small>
                <dl>
                  <div><dt>Revenue</dt><dd>RWF 48.2M</dd></div>
                  <div><dt>Profit</dt><dd>RWF 15.4M</dd></div>
                  <div><dt>Stock</dt><dd>RWF 31.8M</dd></div>
                </dl>
                <div className="overview-meter" aria-hidden="true"><span /></div>
              </div>
            </div>
          </div>
        </section>

        <div className="metric-band">
          <dl className="container metric-list">
            {metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>

        <section className="section modules" id="platform">
          <div className="container">
            <SectionHeading badge="Integrated modules" title="One Operating Picture. No Disconnected Spreadsheets.">
              Every module shares customers, products, suppliers, approvals and financial logic.
            </SectionHeading>
            <div className="four-column">
              {modules.map(([name, description, icon]) => (
                <article className="card module-card" key={name}>
                  <span className="module-icon"><Icon name={icon} /></span>
                  <h3>{titleCase(name)}</h3><p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="solutions">
          <div className="container">
            <SectionHeading badge="Connected operations" title="From Customer Order to Cash—with Control at Every Step.">
              Standardize the work that drives performance while keeping exception visibility.
            </SectionHeading>
            <ol className="four-column workflow">
              {steps.map((step, index) => (
                <li className={index === 1 ? 'card dark' : 'card'} key={step}>
                  <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
                  <strong>{step}</strong>
                  <small>{index === 1 ? 'SO-2026-0918 · RWF 3.84M' : 'Connected and auditable'}</small>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Reporting />

        <section className="section">
          <div className="container">
            <SectionHeading badge="Better management" title="Control Today. Build Tomorrow’s Capacity.">
              Designed around measurable business outcomes—not software for its own sake.
            </SectionHeading>
            <ol className="four-column outcomes">
              {outcomes.map((outcome, index) => (
                <li className="card" key={outcome}><span className="step-number">{String(index + 1).padStart(2, '0')}</span>{outcome}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section dark security" id="security">
          <div className="container security-grid">
            <div>
              <SectionHeading badge="Security by design" title="The Right Access for Every Responsibility.">
                Define roles, approval powers and module permissions with a clear audit trail.
              </SectionHeading>
              <ul className="security-features">
                {securityFeatures.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
            <div className="card permission-card">
              <strong>Sales Manager access</strong>
              <small>Updated 2 hours ago</small>
              <dl>{permissions.map(([name, access]) => <div key={name}><dt>{name}</dt><dd>{access}</dd></div>)}</dl>
            </div>
          </div>
        </section>

        <section className="section partnership" id="partnership">
          <div className="container partnership-grid">
            <img src={import.meta.env.BASE_URL + 'images/partnership.jpg'} alt="Business and university colleagues meeting around a table" loading="lazy" />
            <div>
              <SectionHeading badge="Industry × Academia" title="Built through Practical Collaboration.">
                T-Kay Investment Ltd brings operational insight. Adventist University of Central Africa contributes technology, research and capacity development.
              </SectionHeading>
              <div className="partners">
                <div className="card"><strong>T-KAY</strong><small>Operational leadership</small></div>
                <div className="card"><strong>AUCA</strong><small>Academic expertise</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="section final-cta">
          <div className="container">
            <h2>A Clearer Way to Run the Business Starts Here.</h2>
            <p>Bring operations, accountability and insight into one secure platform.</p>
            {accountButtons()}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <Brand />
            <nav aria-label="Footer navigation">
              {navigation.filter(([, href]) => href !== '#solutions').map(([label, href]) => <a key={href} href={href}>{titleCase(label)}</a>)}
              <button type="button" onClick={() => openDialog('Help centre')}>Help Centre</button>
              <a href={privacyUrl}>Privacy</a>
              <a href={termsUrl}>Terms</a>
            </nav>
          </div>
          <div className="footer-meta"><small>© 2026 T-Kay Investment Ltd</small><small>Kigali, Rwanda · Africa/Kigali (CAT)</small></div>
        </div>
      </footer>

      <dialog ref={dialog} aria-labelledby="dialog-title">
        <h2 id="dialog-title">{titleCase(dialogTitle)}</h2>
        <p>This page will be available in a future update.</p>
        <form method="dialog"><button className="button primary" autoFocus>Close</button></form>
      </dialog>
    </div>
  )
}
