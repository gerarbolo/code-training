// Contrôles de « Signaler une erreur » (F-025, M4.4) : l'e-mail préparé a le bon destinataire,
// un objet avec l'identifiant de la question et un message qui reprend la question intacte,
// même avec des caractères qui ont un sens dans une adresse (« & », « ? », « # », « % »).
// Appelé par tools/check.mjs, qui fournit les modules de l'app et la fonction `check`.

/** Sans adresse : pas de lien ; avec adresse : e-mail complet, décodé à l'identique. */
export function checkErrorReport({ errorReport, texts }, check) {
  const reportTexts = texts.texts.report
  const question = {
    id: 'Q9999',
    statement: 'Vitesse & priorité ? À 50 % #1\nsur deux lignes',
  }
  const position = 'Question 12 sur 40'
  const href = errorReport.buildReportHref('test@exemple.fr', question, position, reportTexts)
  const url = new URL(href)
  const body = url.searchParams.get('body')
  check(
    errorReport.buildReportHref(null, question, position, reportTexts) === null &&
      url.protocol === 'mailto:' &&
      url.pathname === 'test@exemple.fr' &&
      url.searchParams.get('subject') === reportTexts.subject('Q9999') &&
      body === reportTexts.body('Q9999', position, question.statement) &&
      body.includes('Q9999 (Question 12 sur 40)') &&
      body.includes(question.statement),
    'signaler une erreur : e-mail au bon destinataire, objet et message intacts (accents, &, ?, #, %), rien sans adresse',
  )
}
