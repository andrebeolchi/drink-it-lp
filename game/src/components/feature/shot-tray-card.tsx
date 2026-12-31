import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Analytics } from '@/core/analytics'
import type { CardProps } from '@/core/engine/card-registry'
import { createModifier } from '@/core/engine/games/modifier-game'
import { createShotTray, type ShotTrayRound } from '@/core/engine/games/shot-tray'
import { getCurrentPlayer, useGameStore } from '@/core/store/game-store'
import { useSettingsStore } from '@/core/store/settings-store'

import pressSoundUrl from '@/components/assets/sounds/can-roulette-press.mp3'
import boomSoundUrl from '@/components/assets/sounds/hot-potato-boom.mp3'
import { CardBase } from '@/components/feature/card-base'
import { PlayerInventoryIcons } from '@/components/feature/player-inventory-icons'
import { SHOT_CONTENT_STYLE, ShotGlass } from '@/components/feature/shot-glass'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { cn } from '@/components/ui/cn'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'

const DRINKING_MS = 1100

function createRound(): ShotTrayRound {
  const state = useGameStore.getState()
  const drawer = getCurrentPlayer(state)
  const drawerIndex = state.players.filter((p) => p.isActive).findIndex((p) => p.id === drawer?.id)
  return {
    tray: createShotTray(),
    startIndex: Math.max(0, drawerIndex),
    phase: 'idle',
    turn: 0,
    takenShots: [],
    wasShielded: false,
  }
}

export function ShotTrayCard({ card, onComplete }: CardProps) {
  const { t } = useTranslation('common')
  const allPlayers = useGameStore((s) => s.players)
  const registerDrink = useGameStore((s) => s.registerDrink)
  const addModifier = useGameStore((s) => s.addModifier)
  const setShotTrayRound = useGameStore((s) => s.setShotTrayRound)
  const closeCard = useGameStore((s) => s.closeCard)
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)
  const players = allPlayers.filter((p) => p.isActive)

  const mountTimeRef = useRef(Date.now())
  const [round, setRound] = useState(() => useGameStore.getState().shotTrayRound ?? createRound())
  const [ruleText, setRuleText] = useState('')
  const { tray, startIndex, phase, turn, takenShots, wasShielded } = round

  const currentPlayer = players[(startIndex + turn) % players.length]
  const activeShot = takenShots[takenShots.length - 1]
  const content = tray[activeShot]

  // Saved on every step so leaving the screen never reshuffles or repeats a shot
  function updateRound(changes: Partial<ShotTrayRound>) {
    const next = { ...round, ...changes }
    setRound(next)
    setShotTrayRound(next)
  }

  function playSound(url: string) {
    if (!soundEnabled) return
    new Audio(url).play().catch(() => {})
  }

  function handleReveal() {
    const isShielded = currentPlayer.inventory.shields > 0
    if (content === 'STRONG') {
      playSound(boomSoundUrl)
      registerDrink({ playerId: currentPlayer.id, cardId: card.id })
      Analytics.minigameCompleted({
        type: card.minigameType,
        duration_ms: Date.now() - mountTimeRef.current,
      })
      setRound({ ...round, phase: 'reveal', wasShielded: isShielded })
      closeCard()
      return
    }
    if (content === 'EVERYONE') {
      for (const player of players) registerDrink({ playerId: player.id, cardId: card.id })
    }
    if (content === 'SHIELD') {
      useGameStore.setState((state) => ({
        players: state.players.map((p) =>
          p.id !== currentPlayer.id ? p : { ...p, inventory: { ...p.inventory, shields: p.inventory.shields + 1 } }
        ),
      }))
    }
    updateRound({ phase: 'reveal' })
  }

  const revealRef = useRef(handleReveal)
  useEffect(() => {
    revealRef.current = handleReveal
  })

  useEffect(() => {
    if (phase !== 'drinking') return
    const timer = setTimeout(() => revealRef.current(), DRINKING_MS)
    return () => clearTimeout(timer)
  }, [phase])

  function handleTakeShot(index: number) {
    if (phase !== 'choosing' || takenShots.includes(index)) return
    playSound(pressSoundUrl)
    updateRound({ takenShots: [...takenShots, index], phase: 'drinking' })
  }

  function handleNextTurn() {
    setRuleText('')
    updateRound({ turn: turn + 1, phase: 'choosing' })
  }

  function handlePick(playerId: string) {
    registerDrink({ playerId, cardId: card.id })
    handleNextTurn()
  }

  function handleAddRule() {
    addModifier(createModifier({ card, label: ruleText.trim() }))
    handleNextTurn()
  }

  function renderAction() {
    if (content === 'STRONG') return <Button onClick={onComplete}>{t('common.confirm')}</Button>

    if (content === 'PICK') {
      return (
        <div className="flex flex-col gap-2">
          {players
            .filter((p) => p.id !== currentPlayer.id)
            .map((player) => (
              <div key={player.id} className="flex items-center gap-3 rounded-lg bg-surface-raised px-3 py-2">
                <Avatar name={player.name} avatarColor={player.avatarColor} size="sm" />
                <Text truncate className="flex-1 text-sm font-medium text-foreground">
                  {player.name}
                </Text>
                <PlayerInventoryIcons inventory={player.inventory} />
                <Button size="sm" variant="danger" className="w-auto" onClick={() => handlePick(player.id)}>
                  {t('card.shotTrayPickButton')}
                </Button>
              </div>
            ))}
        </div>
      )
    }

    if (content === 'RULE') {
      return (
        <div className="flex flex-col gap-3">
          <Input
            placeholder={t('card.ruleDescriptionPlaceholder')}
            value={ruleText}
            onChange={(e) => setRuleText(e.target.value)}
            maxLength={60}
          />
          <Button disabled={!ruleText.trim()} onClick={handleAddRule}>
            {t('card.shotTrayAddRule')}
          </Button>
        </div>
      )
    }

    return <Button onClick={handleNextTurn}>{t('card.shotTrayNext')}</Button>
  }

  return (
    <CardBase
      card={card}
      title={t(`${card.i18nKey}.title`)}
      description={phase === 'idle' ? t(`${card.i18nKey}.description`) : ''}
      onSkip={phase === 'idle' ? onComplete : undefined}
    >
      {phase !== 'idle' && phase !== 'reveal' && (
        <div className="flex items-center justify-center gap-2 self-center rounded-full bg-surface-raised px-3 py-2">
          <Text className="text-sm text-muted">{t('card.shotTrayTurn')}</Text>
          <Avatar name={currentPlayer.name} avatarColor={currentPlayer.avatarColor} size="sm" />
          <Text truncate className="max-w-32 text-sm font-semibold text-foreground">
            {currentPlayer.name}
          </Text>
        </div>
      )}

      <div className="grid grid-cols-4 gap-x-2 gap-y-3 rounded-xl border border-border bg-surface-raised p-3">
        {tray.map((shot, index) => {
          const isTaken = takenShots.includes(index)
          const isDrinking = phase === 'drinking' && index === activeShot
          return (
            <button
              key={index}
              aria-label={t('card.shotTrayShotLabel', { number: index + 1 })}
              disabled={phase !== 'choosing' || isTaken}
              onClick={() => handleTakeShot(index)}
              className={cn('rounded-lg py-1', phase === 'choosing' && !isTaken && 'active:bg-surface-overlay')}
            >
              <ShotGlass state={isDrinking ? 'drinking' : isTaken ? 'empty' : 'full'} content={shot} />
            </button>
          )
        })}
      </div>

      {phase === 'idle' && <Button onClick={() => updateRound({ phase: 'choosing' })}>{t('card.shotTrayStart')}</Button>}

      {(phase === 'choosing' || phase === 'drinking') && (
        <Text className="text-center text-sm text-muted">
          {t(phase === 'choosing' ? 'card.shotTrayChoose' : 'card.shotTrayDrinking')}
        </Text>
      )}

      {phase === 'reveal' && (
        <>
          <div
            className={cn('animate-zoom-in flex flex-col gap-1 rounded-lg p-4 text-center', SHOT_CONTENT_STYLE[content].panel)}
          >
            <Text className={cn('text-xl font-bold', SHOT_CONTENT_STYLE[content].text)}>
              {t(`card.shotTrayResult.${content}.title`)}
            </Text>
            <Text className="text-sm text-foreground">
              {t(wasShielded ? 'card.shotTrayShielded' : `card.shotTrayResult.${content}.body`, {
                name: currentPlayer.name,
              })}
            </Text>
          </div>
          {renderAction()}
        </>
      )}
    </CardBase>
  )
}
