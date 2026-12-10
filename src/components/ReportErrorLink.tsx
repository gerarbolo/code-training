// Bouton « Signaler une erreur » (F-025, M4.4) sous l'explication d'une question : ouvre
// l'app e-mail avec un message déjà rédigé (lib/errorReport.ts). Rien n'est affiché tant que
// l'adresse de réception n'est pas configurée (REPORT_EMAIL).

import { buildReportHref, REPORT_EMAIL } from '../lib/errorReport'
import type { Question } from '../types/content'
import { texts } from '../texts'
import styles from './ReportErrorLink.module.css'

type ReportErrorLinkProps = {
  question: Question
  position: string // ex. « Question 12 sur 40 », repris dans l'e-mail
}

export function ReportErrorLink({ question, position }: ReportErrorLinkProps) {
  const href = buildReportHref(REPORT_EMAIL, question, position, texts.report)
  if (href === null) return null
  return (
    <a href={href} className={`text-button ${styles.link}`}>
      {texts.report.button}
      <span className="visually-hidden"> {texts.report.opensMail}</span>
    </a>
  )
}
