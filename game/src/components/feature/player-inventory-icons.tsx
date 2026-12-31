import { Hand, PersonStanding, Shield, Toilet, Wine } from 'lucide-react'

import type { Player } from '@/core/types/player'

export function PlayerInventoryIcons({ inventory }: { inventory: Player['inventory'] }) {
  const hasStatue = inventory.statue > 0
  const hasToast = inventory.toast > 0
  if (inventory.shields === 0 && inventory.bathroom === 0 && inventory.salute === 0 && !hasStatue && !hasToast) {
    return null
  }

  return (
    <div className="flex items-center gap-1 text-muted">
      {inventory.shields > 0 && <Shield className="h-4 w-4" />}
      {inventory.bathroom > 0 && <Toilet className="h-4 w-4" />}
      {inventory.salute > 0 && <Hand className="h-4 w-4" />}
      {hasStatue && <PersonStanding className="h-4 w-4" />}
      {hasToast && <Wine className="h-4 w-4" />}
    </div>
  )
}
