import { titleCase } from '../utils/titleCase.js'
import { AdminButton } from './AdminShell.jsx'
import Icon from './Icon.jsx'

export default function AdminActionForm({ id, title, description, label, icon, onClose, onSubmit, onDraft, children, danger, actionsAtTop = false, note }) {
  const actions = (
    <div className="user-editor-footer">
      {note && <small>{note}</small>}
      <div className="actions">
        <AdminButton onClick={onClose}>Cancel</AdminButton>
        {onDraft && <AdminButton onClick={(event) => onDraft(event.currentTarget.form)}>Save Draft</AdminButton>}
        <button type="submit" className={'button ' + (danger ? 'user-danger' : 'primary')}>{icon && <Icon name={icon} />}{titleCase(label)}</button>
      </div>
    </div>
  )
  return (
    <form className="admin-action-form" onSubmit={onSubmit}>
      <header className="user-editor-header">
        <div><h2 id={id}>{titleCase(title)}</h2><p>{description}</p></div>
        <AdminButton aria-label="Close dialog" onClick={onClose}>✕</AdminButton>
      </header>
      {actionsAtTop && actions}
      <div className="user-editor-body">{children}</div>
      {!actionsAtTop && actions}
    </form>
  )
}
