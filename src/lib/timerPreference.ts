// Dernier chrono choisi avant un examen : il est présélectionné la fois suivante.

import { TIMER_MODES, type TimerMode } from './examSession'
import { readItem, writeItem } from './storage'

const STORAGE_KEY = 'code-training.timer-mode'

/** Chrono à présélectionner : le dernier choisi, sinon 20 s par question (comme le jour J). */
export function loadTimerMode(): TimerMode {
  const saved = readItem(STORAGE_KEY)
  return TIMER_MODES.find((mode) => mode === saved) ?? 'perQuestion'
}

/** Retient le chrono choisi pour la prochaine fois. */
export function saveTimerMode(timerMode: TimerMode): void {
  writeItem(STORAGE_KEY, timerMode)
}
