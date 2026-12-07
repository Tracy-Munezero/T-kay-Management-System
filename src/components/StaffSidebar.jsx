import Icon from './Icon.jsx'
import { Brand } from './PageHeader.jsx'

const benefits = [
  'Role-based access protects sensitive information',
  'Every sign-in and approval is audit logged',
  'Encrypted transmission and managed sessions',
]

export default function StaffSidebar() {
  return (
    <aside className="signin-sidebar" style={{ '--city-image': `url("${import.meta.env.BASE_URL}images/kigali.jpg")` }}>
      <Brand href={import.meta.env.BASE_URL} />
      <div className="signin-intro">
        <span>Integrated business management</span>
        <h2>One Secure View of the Business You Are Building.</h2>
        <p>Access sales, inventory, finance and decision-ready insight through a platform designed for accountable growth.</p>
        <ul>{benefits.map((benefit) => <li key={benefit}><Icon name="check" />{benefit}</li>)}</ul>
      </div>
      <strong className="signin-collab">T-Kay Investment Ltd × AUCA</strong>
    </aside>
  )
}
