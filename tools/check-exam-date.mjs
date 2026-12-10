// Contrôles de la date d'examen et du rythme conseillé (F-020, M3.4) : lecture de la date
// enregistrée, date saisie (refusée si absente ou passée), jours restants (changement
// d'heure compris), étapes du rythme.
// Appelé par tools/check.mjs, qui fournit les modules de l'app et la fonction `check`.

/** Date enregistrée : bonne lecture, et refus d'une donnée abîmée ou d'un jour inexistant. */
export function checkExamDateParsing({ examDate }, check) {
  const { parseExamDate, parseDay, formatDay } = examDate
  const longPlace = 'x'.repeat(80)
  check(
    parseExamDate('{"date":"2027-01-14","place":"Lyon 3e"}')?.place === 'Lyon 3e' &&
      parseExamDate(`{"date":"2027-01-14","place":"${longPlace}"}`)?.place.length === 60 &&
      parseExamDate('{"date":"2027-02-30","place":""}') === null && // 30 février
      parseExamDate('{"date":"14/01/2027","place":""}') === null &&
      parseExamDate('{"date":"2027-01-14"}') === null && // lieu manquant
      parseExamDate('pas du JSON') === null &&
      parseDay('2028-02-29') !== null && // année bissextile
      formatDay(new Date(2027, 0, 4, 23, 30).getTime()) === '2027-01-04',
    'date d’examen : lecture, lieu limité à 60 caractères, jour inexistant et donnée abîmée refusés',
  )
}

/** Date saisie dans le formulaire : jour existant, à partir d'aujourd'hui ; lieu nettoyé. */
export function checkDateInput({ examDate }, check) {
  const { getDateError, cleanExamDate } = examDate
  const today = '2027-03-25'
  const errors = [
    '',
    '2027-02-30',
    '2027-03-24',
    '2026-12-31',
    '2027-03-25',
    '2027-03-26',
    '2028-01-01',
  ]
    .map((date) => getDateError(date, today))
    .join()
  const cleaned = cleanExamDate({ date: today, place: `  Lyon 3e ${'x'.repeat(80)}` })
  check(
    errors === 'missing,missing,past,past,,,' &&
      cleaned.place.startsWith('Lyon 3e') &&
      cleaned.place.length === 60,
    'date saisie : vide ou jour inexistant refusés, veille et année passée refusées, aujourd’hui et après acceptés ; lieu nettoyé',
  )
}

/** Jours restants et étape du rythme, aux limites de chaque étape. */
export function checkRevisionPhase({ examDate }, check) {
  const { getDaysUntil, getRevisionPhase, parseDay } = examDate
  // Lu à 23 h 30 : le jour compte encore pour aujourd'hui
  const now = new Date(2027, 2, 25, 23, 30).getTime()
  const days = (text) => getDaysUntil(parseDay(text), now)
  const phases = [31, 30, 8, 7, 2, 1, 0, -1].map(getRevisionPhase).join()
  check(
    days('2027-03-25') === 0 &&
      days('2027-03-26') === 1 &&
      days('2027-04-02') === 8 && // passage à l'heure d'été le 28 mars (en France)
      days('2027-03-20') === -5 &&
      phases === 'longTerm,month,month,lastWeek,lastWeek,eve,today,past',
    'rythme conseillé : jours restants (heure d’été comprise), étapes > 30 j, 8-30 j, 2-7 j, veille, jour J, passé',
  )
}
