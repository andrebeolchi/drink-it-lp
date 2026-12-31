export type ShotContent = 'STRONG' | 'WATER' | 'EVERYONE' | 'PICK' | 'RULE' | 'SHIELD'

export interface ShotTrayRound {
  tray: ShotContent[]
  startIndex: number
  phase: 'idle' | 'choosing' | 'drinking' | 'reveal'
  turn: number
  takenShots: number[]
  wasShielded: boolean
}

// One strong shot ends the round. Everything else is a surprise that keeps it going.
const TRAY: ShotContent[] = ['STRONG', 'WATER', 'WATER', 'WATER', 'EVERYONE', 'PICK', 'RULE', 'SHIELD']

export function createShotTray(): ShotContent[] {
  const tray = [...TRAY]
  for (let i = tray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tray[i], tray[j]] = [tray[j], tray[i]]
  }
  return tray
}
