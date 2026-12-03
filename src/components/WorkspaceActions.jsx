import { useRef } from 'react'
import { AdminButton } from './AdminShell.jsx'

export default function WorkspaceActions({ id, label, children }) {
  const menu = useRef(null)
  const menuId = 'sales-actions-' + id
  return (
    <>
      <AdminButton icon="more" title="More actions" aria-label={'Actions for ' + label}
        popoverTarget={menuId} onClick={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect()
          menu.current.style.right = Math.max(8, window.innerWidth - bounds.right) + 'px'
          menu.current.style.top = Math.max(8, Math.min(bounds.bottom + 4, window.innerHeight - 144)) + 'px'
        }} />
      <div ref={menu} id={menuId} popover="auto" className="sales-actions-menu"
        onClick={() => menu.current.hidePopover()}>
        {children}
      </div>
    </>
  )
}

