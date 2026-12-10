// Panneau triangulaire « danger » des plaques jaunes du prototype (date d'examen, examen
// blanc du parcours). Décoratif : le texte de la plaque dit tout.

type WarningSignProps = {
  width: number // largeur en pixels ; la hauteur suit les proportions du panneau
  className?: string
}

export function WarningSign({ width, className }: WarningSignProps) {
  return (
    <svg
      className={className}
      width={width}
      height={Math.round((width * 58) / 64)}
      viewBox="0 0 64 58"
      aria-hidden="true"
    >
      <path
        d="M32 4 L60 54 H4 Z"
        fill="var(--color-sign-surface)"
        stroke="var(--signal-red)"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M32 22v14M32 43v.5"
        stroke="var(--brand-charcoal)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}
