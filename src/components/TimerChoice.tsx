// Choix du chrono (F-004) : avant un examen, et comme « chrono par défaut » dans les Réglages
// (F-042). Les trois modes deviennent des cartes à cocher (ChoiceCards).

import { TIMER_MODES, type TimerMode } from '../lib/examSession'
import { texts } from '../texts'
import { ChoiceCards } from './ChoiceCards'

type TimerChoiceProps = {
  legend: string
  value: TimerMode
  onChange: (timerMode: TimerMode) => void
}

export function TimerChoice({ legend, value, onChange }: TimerChoiceProps) {
  const choices = TIMER_MODES.map((timerMode) => ({
    value: timerMode,
    ...texts.examStart.timerModes[timerMode],
  }))
  return (
    <ChoiceCards
      legend={legend}
      name="timer-mode"
      choices={choices}
      value={value}
      onChange={onChange}
    />
  )
}
