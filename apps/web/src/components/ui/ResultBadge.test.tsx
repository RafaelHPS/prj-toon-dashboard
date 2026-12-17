import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FormStreak } from '@/components/ui/FormStreak'
import { ResultBadge } from '@/components/ui/ResultBadge'

describe('ResultBadge', () => {
  it('announces the result as text, not only color', () => {
    render(<ResultBadge isWin={false} />)
    expect(screen.getByText('Derrota')).toBeVisible()
  })

  it('shows remakes as neutral', () => {
    render(<ResultBadge isWin isRemake />)
    expect(screen.getByText('Refeita')).toBeVisible()
    expect(screen.queryByText('Vitória')).not.toBeInTheDocument()
  })
})

describe('FormStreak', () => {
  it('summarizes the streak for screen readers', () => {
    render(<FormStreak results={[true, true, false]} />)
    expect(screen.getByText('Últimas 3 partidas: 2 vitórias e 1 derrotas')).toBeInTheDocument()
  })

  it('renders a dash when there is no history', () => {
    render(<FormStreak results={[]} />)
    expect(screen.getByText('—')).toBeVisible()
  })
})
