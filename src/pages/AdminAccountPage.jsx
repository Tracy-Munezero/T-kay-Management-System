import { useState } from 'react'
import AccountSettings from '../components/AccountSettings.jsx'
import { RecordsPage } from './AdminRecordsPages.jsx'

const identity = { role: 'System Administrator', department: 'Platform Administration', workspace: 'Admin', email: 'admin@example.com' }
export default function AdminAccountPage() {
  const [profile, setProfile] = useState({ firstName: 'Demo', lastName: 'Administrator' })
  const [modal, setModal] = useState(null)
  return (
    <RecordsPage title="Account Settings" active="Profile & Settings" description="System Administrator · Platform Administration"
      modal={modal} setModal={setModal}>
      <AccountSettings identity={identity} profile={profile} onSave={setProfile} />
    </RecordsPage>
  )
}
