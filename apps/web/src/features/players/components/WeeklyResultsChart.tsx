import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

import { ARAM_MAYHEM_LABEL } from '@toon/shared'

import { cx } from '@/utils/class-names.util'
import { formatShortDate } from '@/utils/format.util'

import styles from './WeeklyResultsChart.module.css'

import type { WeeklyResult } from '@/features/players/utils/weekly-results.util'

interface WeeklyResultsChartProps {
  weeks: readonly WeeklyResult[]
}

/**
 * Stacked wins/losses per week. The chart is decorative for screen readers: the same numbers
 * are in the visually hidden table right after it (WCAG 1.1.1).
 */
export function WeeklyResultsChart({ weeks }: WeeklyResultsChartProps): React.JSX.Element {
  const data = weeks.map((week) => ({
    label: formatShortDate(week.weekStart.toISOString()),
    wins: week.wins,
    losses: week.losses,
  }))

  return (
    <section aria-labelledby="h-weekly" className="card">
      <div className="card-header">
        <div>
          <h2 id="h-weekly" className="card-title display">
            Vitórias e derrotas por semana
          </h2>
          <p className="card-subtitle">{`${ARAM_MAYHEM_LABEL} · últimas ${weeks.length} semanas`}</p>
        </div>
        <ul className={styles.legend} aria-hidden="true">
          <li>
            <span className={cx(styles.swatch, styles.win)} />
            Vitórias
          </li>
          <li>
            <span className={cx(styles.swatch, styles.loss)} />
            Derrotas
          </li>
        </ul>
      </div>
      <div className="card-body" aria-hidden="true">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
            accessibilityLayer={false}
          >
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="var(--color-text-subtle)"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              stroke="var(--color-text-subtle)"
              fontSize={12}
              tickLine={false}
            />
            <Bar dataKey="wins" stackId="results" fill="var(--color-win)" isAnimationActive={false}>
              <LabelList
                dataKey="wins"
                position="center"
                fill="var(--color-text-on-accent)"
                fontSize={12}
                fontWeight={700}
              />
            </Bar>
            <Bar
              dataKey="losses"
              stackId="results"
              fill="var(--color-loss)"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="losses"
                position="center"
                fill="var(--color-text-on-accent)"
                fontSize={12}
                fontWeight={700}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Vitórias e derrotas por semana</caption>
        <thead>
          <tr>
            <th scope="col">Semana de</th>
            <th scope="col">Vitórias</th>
            <th scope="col">Derrotas</th>
          </tr>
        </thead>
        <tbody>
          {data.map((week) => (
            <tr key={week.label}>
              <th scope="row">{week.label}</th>
              <td>{week.wins}</td>
              <td>{week.losses}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
