import type { DeckCard } from '@/core/types'

export type BenefitType = 'SHIELD' | 'BATHROOM' | 'SALUTE' | 'STATUE' | 'TOAST'

const CARD_BENEFIT_MAP: Record<string, BenefitType> = {
  card_shield: 'SHIELD',
  card_bathroom: 'BATHROOM',
  card_salute: 'SALUTE',
  card_statue: 'STATUE',
  card_toast: 'TOAST',
}

export function getBenefitType(card: DeckCard): BenefitType {
  return CARD_BENEFIT_MAP[card.id] ?? 'SHIELD'
}
