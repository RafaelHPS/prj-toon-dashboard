import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { SegmentedControl } from '@/components/ui/SegmentedControl'

const OPTIONS = [
  { value: 'solo', label: 'Solo/Duo' },
  { value: 'flex', label: 'Flex' },
] as const

describe('SegmentedControl', () => {
  it('exposes a labelled group with the pressed state', () => {
    render(<SegmentedControl label="Fila" options={OPTIONS} value="solo" onChange={vi.fn()} />)

    const group = screen.getByRole('group', { name: 'Fila' })
    expect(group).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Solo/Duo' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Flex' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('reports the chosen option, also from the keyboard', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<SegmentedControl label="Fila" options={OPTIONS} value="solo" onChange={handleChange} />)

    await user.tab()
    await user.tab()
    await user.keyboard('{Enter}')

    expect(handleChange).toHaveBeenCalledWith('flex')
  })
})
