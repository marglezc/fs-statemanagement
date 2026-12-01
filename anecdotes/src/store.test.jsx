import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, renderHook, screen } from '@testing-library/react'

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
import AnecdoteList from './components/AnecdoteList'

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

  it('provides anecdotes sorted descending by votes to AnecdoteList', () => {
    const unsorted = [
      { id: '1', content: 'Low votes', votes: 1 },
      { id: '2', content: 'High votes', votes: 7 },
      { id: '3', content: 'Mid votes', votes: 3 },
    ]
    useAnecdoteStore.setState({ anecdotes: unsorted, filter: '' })

    const { result } = renderHook(() => useAnecdotes())
    expect(result.current.map((a) => a.id)).toEqual(['2', '3', '1'])

    render(<AnecdoteList />)
    const items = screen.getAllByText(/votes$/)
    expect(items.map((el) => el.textContent)).toEqual([
      'High votes',
      'Mid votes',
      'Low votes',
    ])
  })

  it('provides a properly filtered list of anecdotes to AnecdoteList', () => {
    const anecdotes = [
      { id: '1', content: 'Debugging is twice as hard', votes: 2 },
      { id: '2', content: 'Premature optimization is the root of all evil', votes: 5 },
    ]
    useAnecdoteStore.setState({ anecdotes, filter: 'debug' })

    render(<AnecdoteList />)
    expect(screen.getByText('Debugging is twice as hard')).toBeDefined()
    expect(
      screen.queryByText('Premature optimization is the root of all evil')
    ).toBeNull()
  })

  it('voting increases the number of votes for an anecdote', async () => {
    const anecdote = { id: '1', content: 'Test anecdote', votes: 2 }
    useAnecdoteStore.setState({ anecdotes: [anecdote], filter: '' })
    anecdoteService.update.mockResolvedValue({ ...anecdote, votes: 3 })

    const { result: actions } = renderHook(() => useAnecdoteActions())
    await act(async () => {
      await actions.current.vote('1')
    })

    const { result: anecdotes } = renderHook(() => useAnecdotes())
    expect(anecdotes.current[0].votes).toBe(3)
    expect(anecdoteService.update).toHaveBeenCalledWith('1', {
      ...anecdote,
      votes: 3,
    })
  })
})
