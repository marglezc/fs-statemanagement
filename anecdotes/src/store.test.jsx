import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'

vi.mock('./services/anecdotes', () => ({
  default: {
    getAll: vi.fn(),
    createNew: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

import anecdoteService from './services/anecdotes'
import useAnecdoteStore, { useAnecdoteActions, useAnecdotes } from './store'

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: '' })
  vi.clearAllMocks()
})

afterEach(() => {
  cleanup()
})

describe('anecdotes store and components', () => {
  it('initializes state with anecdotes returned by the backend', async () => {
    const mockAnecdotes = [
      { id: '1', content: 'If it hurts, do it more often', votes: 0 },
      { id: '2', content: 'Premature optimization is the root of all evil.', votes: 3 },
    ]
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes)

    const { result: actions } = renderHook(() => useAnecdoteActions())
    await act(async () => {
      await actions.current.initialize()
    })

    const { result: anecdotes } = renderHook(() => useAnecdotes())
    expect(anecdotes.current).toHaveLength(2)
    expect(anecdotes.current).toEqual(
      expect.arrayContaining(mockAnecdotes)
    )
  })
})
