// Cadre commun à toutes les pages, d'après le prototype (direction 6) :
// en-tête « CODE TRAINING » souligné d'un filet, avec le lien « Réglages » à droite (M5.1),
// contenu de la page (fourni par le routeur via <Outlet />), puis barre d'onglets texte en bas,
// à portée du pouce.

import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { texts } from '../texts'
import styles from './Layout.module.css'

export function Layout() {
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  // Accessibilité (M5.3) : à chaque changement d'écran (onglet, lien), le focus va sur le titre
  // principal, pour qu'un lecteur d'écran annonce le nouvel écran et que la touche Tab reparte
  // de là. Pas à l'ouverture de l'app (clé « default ») : le lecteur lit déjà la page.
  useEffect(() => {
    if (location.key === 'default') return
    const heading = mainRef.current?.querySelector('h1')
    if (heading) {
      heading.tabIndex = -1
      heading.focus()
    }
  }, [location.key])

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <NavLink to="/" className={styles.brand}>
          {texts.appName}
        </NavLink>
        <NavLink to="/reglages" className={styles.settingsLink}>
          {texts.nav.settings}
        </NavLink>
      </header>
      <main ref={mainRef} className={styles.main}>
        <Outlet />
      </main>
      <nav aria-label={texts.nav.mainLabel} className={styles.tabBar}>
        <NavLink to="/" end className={styles.tab}>
          {texts.nav.home}
        </NavLink>
        <NavLink to="/series" className={styles.tab}>
          {texts.nav.series}
        </NavLink>
        <NavLink to="/themes" className={styles.tab}>
          {texts.nav.themes}
        </NavLink>
        <NavLink to="/historique" className={styles.tab}>
          {texts.nav.history}
        </NavLink>
      </nav>
    </div>
  )
}
