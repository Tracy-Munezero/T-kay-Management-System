import { titleCase } from '../utils/titleCase.js'
import { useEffect } from 'react'
import { Brand } from '../components/PageHeader.jsx'
import { privacy, terms } from './legalContent.js'
import '../styles/legal.css'

export const termsUrl = import.meta.env.BASE_URL + 'legal/terms-of-use'
export const privacyUrl = import.meta.env.BASE_URL + 'legal/privacy-policy'

export default function LegalPage({ policy }) {
  const isPrivacy = policy === 'privacy'
  const { title, intro, sections } = isPrivacy ? privacy : terms

  useEffect(() => {
    document.title = titleCase(title) + ' | T-Kay Investment Ltd'
  }, [title])

  return (
    <>
      <header className="legal-header">
        <div className="container header-layout">
          <Brand href={import.meta.env.BASE_URL} />
        </div>
      </header>
      <main className="container legal-main">
        <article className="card legal-card">
          <h1>{titleCase(title)}</h1>
          <p className="legal-date">Draft · <time dateTime="2026-12-01">1 December 2026</time></p>
          <p>{intro}</p>
          <nav className="legal-contents" aria-label="On this page">
            <ul>
              {sections.map(([heading], index) => (
                <li key={heading}><a href={`#section-${index + 1}`}>{titleCase(heading)}</a></li>
              ))}
            </ul>
          </nav>
          {sections.map(([heading, body], index) => (
            <section key={heading} id={`section-${index + 1}`}>
              <h2>{titleCase(heading)}</h2>
              <p>{body}</p>
            </section>
          ))}
          {isPrivacy && (
            <p><a href="https://dpo.gov.rw/dpp-law/rights-of-the-data-subject">Rwanda Data Protection &amp; Privacy Office</a></p>
          )}
        </article>
        <nav aria-label="Legal navigation">
          <a href={isPrivacy ? termsUrl : privacyUrl}>{isPrivacy ? 'Terms of Use' : 'Privacy Policy'}</a>
          <a href={import.meta.env.BASE_URL}>Back to Homepage</a>
        </nav>
      </main>
    </>
  )
}
