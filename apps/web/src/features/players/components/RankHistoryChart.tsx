import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { StatTile } from '@/components/ui/StatTile'
import { cx } from '@/utils/class-names.util'
import { formatRankScore, formatRankShort, getRankFromScore, getRankScore } from '@/utils/rank.util'

import styles from './RankHistoryChart.module.css'

import type { RankHistoryPoint, RankedQueueType } from '@/features/players/types'

interface RankHistoryChartProps {
  history: readonly RankHistoryPoint[]
}

const QUEUE_OPTIONS = [
  { value: 'RANKED_SOLO_5x5', label: 'Solo/Duo' },
  { value: 'RANKED_FLEX_SR', label: 'Flex' },
] as const

const DIVISION_POINTS = 100
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

/** LP over time on a continuous rank scale (divisions are 100-point bands). */
export function RankHistoryChart({ history }: RankHistoryChartProps): React.JSX.Element {
  const [queueType, setQueueType] = useState<RankedQueueType>('RANKED_SOLO_5x5')
  const points = history
    .filter((point) => point.queueType === queueType)
    .map((point) => ({ time: new Date(point.capturedAt).getTime(), score: getRankScore(point) }))
  const first = points[0]
  const last = points.at(-1)
  const peak = points.reduce((max, point) => Math.max(max, point.score), Number.NEGATIVE_INFINITY)

  return (
    <section aria-labelledby="h-lp" className={cx('card', styles.card)}>
      <div className={styles.header}>
        <div>
          <h2 id="h-lp" className="card-title">
            PDL ao longo do tempo
          </h2>
          <p className={cx('muted', styles.small)}>Um ponto a cada mudança de elo registrada</p>
        </div>
        <SegmentedControl
          label="Fila do gráfico"
          options={QUEUE_OPTIONS}
          value={queueType}
          onChange={setQueueType}
        />
      </div>

      {points.length < 2 || !first || !last ? (
        <p className="muted">
          Ainda não há histórico suficiente nesta fila — o gráfico aparece após algumas
          atualizações.
        </p>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Gráfico de PDL: de ${formatRankScore(first.score)} em ${shortDate.format(first.time)} para ${formatRankScore(last.score)} em ${shortDate.format(last.time)}`}
          >
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid
                  stroke="var(--color-border)"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(time: number) => shortDate.format(time)}
                  stroke="var(--color-text-subtle)"
                  fontSize={12}
                />
                <YAxis
                  domain={getDomain(points)}
                  ticks={getTicks(points)}
                  tickFormatter={(score: number) => formatRankShort(getRankFromScore(score))}
                  stroke="var(--color-text-muted)"
                  fontSize={12}
                  width={64}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-surface-3)',
                    border: '1px solid var(--color-border-strong)',
                    borderRadius: 6,
                  }}
                  labelFormatter={(time) =>
                    typeof time === 'number' ? shortDate.format(time) : ''
                  }
                  formatter={(score) => [
                    typeof score === 'number' ? formatRankScore(score) : '',
                    'Elo',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--color-gold)"
                  strokeWidth={2.5}
                  fill="var(--color-gold)"
                  fillOpacity={0.08}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className={styles.tiles}>
            <StatTile variant="well" label="Registros" value={points.length} />
            <StatTile
              variant="well"
              label="Saldo de PDL"
              value={formatSigned(last.score - first.score)}
              valueColor={
                last.score >= first.score ? 'var(--color-win-text)' : 'var(--color-loss-text)'
              }
            />
            <StatTile variant="well" label="Pico" value={formatRankScore(peak)} />
          </div>
        </>
      )}
    </section>
  )
}

function getDomain(points: readonly { score: number }[]): [number, number] {
  const scores = points.map((point) => point.score)
  const min = Math.floor(Math.min(...scores) / DIVISION_POINTS) * DIVISION_POINTS
  const max = Math.ceil((Math.max(...scores) + 1) / DIVISION_POINTS) * DIVISION_POINTS
  return [min, max]
}

function getTicks(points: readonly { score: number }[]): number[] {
  const [min, max] = getDomain(points)
  return Array.from(
    { length: (max - min) / DIVISION_POINTS + 1 },
    (_, index) => min + index * DIVISION_POINTS,
  )
}

function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : String(value)
}
