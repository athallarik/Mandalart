import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { NumberStepper } from './NumberStepper'
import { CheckToggle } from './CheckToggle'

function Controlled({ initial = 10, onChange = () => {} }) {
  const [v, setV] = useState(initial)
  return <NumberStepper label="Belajar ML" value={v} unit="menit" onChange={(n) => { setV(n); onChange(n) }} />
}

test('stepper buttons change by 1 and 5', () => {
  const spy = vi.fn()
  render(<Controlled onChange={spy} />)
  fireEvent.click(screen.getByRole('button', { name: 'Tambah 5' }))
  fireEvent.click(screen.getByRole('button', { name: 'Kurangi 1' }))
  expect(spy).toHaveBeenLastCalledWith(14)
  expect(screen.getByRole('spinbutton', { name: 'Belajar ML' })).toHaveValue(14)
})

test('stepper never goes below zero', () => {
  render(<Controlled initial={3} />)
  fireEvent.click(screen.getByRole('button', { name: 'Kurangi 5' }))
  expect(screen.getByRole('spinbutton')).toHaveValue(0)
})

test('typing a decimal keeps it; clearing the field sends null', () => {
  const spy = vi.fn()
  render(<Controlled onChange={spy} />)
  const input = screen.getByRole('spinbutton')
  fireEvent.change(input, { target: { value: '2.5' } })
  expect(spy).toHaveBeenLastCalledWith(2.5)
  fireEvent.change(input, { target: { value: '' } })
  expect(spy).toHaveBeenLastCalledWith(null)
})

test('CheckToggle reports pressed state and flips on click', () => {
  const spy = vi.fn()
  render(<CheckToggle label="Tidur sebelum jam 12" checked={false} onChange={spy} />)
  const btn = screen.getByRole('checkbox', { name: 'Tidur sebelum jam 12' })
  expect(btn).toHaveAttribute('aria-checked', 'false')
  fireEvent.click(btn)
  expect(spy).toHaveBeenCalledWith(true)
})
