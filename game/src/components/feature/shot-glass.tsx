import { Crosshair, Droplet, Flame, ScrollText, Shield, Users, type LucideIcon } from 'lucide-react'
import { useId } from 'react'

import type { ShotContent } from '@/core/engine/games/shot-tray'

import { cn } from '@/components/ui/cn'

export type ShotGlassState = 'full' | 'drinking' | 'empty'

export const SHOT_CONTENT_STYLE: Record<ShotContent, { icon: LucideIcon; text: string; panel: string }> = {
  STRONG: { icon: Flame, text: 'text-danger', panel: 'bg-danger/10' },
  WATER: { icon: Droplet, text: 'text-brand', panel: 'bg-brand/10' },
  EVERYONE: { icon: Users, text: 'text-warning', panel: 'bg-warning/10' },
  PICK: { icon: Crosshair, text: 'text-card-showdown', panel: 'bg-card-showdown/10' },
  RULE: { icon: ScrollText, text: 'text-card-group', panel: 'bg-card-group/10' },
  SHIELD: { icon: Shield, text: 'text-success', panel: 'bg-success/10' },
}

interface Props {
  state: ShotGlassState
  content: ShotContent
}

export function ShotGlass({ state, content }: Props) {
  const clipId = useId()
  const { icon: Icon, text } = SHOT_CONTENT_STYLE[content]

  return (
    <div className="relative flex h-20 w-full items-center justify-center">
      <svg
        viewBox="0 0 60 76"
        className={cn('h-20 w-16', state === 'drinking' && 'animate-shot-drink', state === 'empty' && 'opacity-30')}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M10 8 H50 L45 64 H15 Z" />
          </clipPath>
        </defs>
        <path d="M6 4 H54 L48 72 H12 Z" fill="hsl(var(--foreground) / 0.08)" />
        {state !== 'empty' && (
          <g clipPath={`url(#${clipId})`}>
            <g className={state === 'drinking' ? 'animate-shot-empty' : undefined}>
              <rect x="6" y="18" width="48" height="50" fill="hsl(var(--warning))" />
              <rect x="6" y="18" width="48" height="4" fill="hsl(var(--foreground) / 0.45)" />
            </g>
          </g>
        )}
        <path
          d="M6 4 H54 L48 72 H12 Z"
          fill="none"
          stroke="hsl(var(--foreground) / 0.55)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M15 12 L18 56" stroke="hsl(var(--foreground) / 0.4)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {state === 'empty' && <Icon className={cn('animate-zoom-in absolute h-7 w-7', text)} />}
    </div>
  )
}
