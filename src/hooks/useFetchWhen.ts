import axios from 'axios'
import { useCallback, useEffect, useReducer, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { isAuthError, isCancel } from './apiError'
import { notifyRequestError } from './notify'

export interface FetchState<T> {
  data: T | null
  loading: boolean
  error: unknown
}

export interface FetchResult<T> extends FetchState<T> {
  refetch: () => void
}

const ACTION = {
  API_REQUEST: 'api-request',
  FETCH_DATA: 'fetch-data',
  ERROR: 'error',
  IDLE: 'idle',
} as const

type Action<T> =
  | { type: typeof ACTION.API_REQUEST }
  | { type: typeof ACTION.FETCH_DATA; payload: T }
  | { type: typeof ACTION.ERROR; payload: unknown }
  | { type: typeof ACTION.IDLE }

function reducer<T>(state: FetchState<T>, action: Action<T>): FetchState<T> {
  switch (action.type) {
    case ACTION.API_REQUEST:
      return { ...state, loading: true, error: null }
    case ACTION.FETCH_DATA:
      return { data: action.payload, loading: false, error: null }
    case ACTION.ERROR:
      return { ...state, loading: false, error: action.payload }
    case ACTION.IDLE:
      return { ...state, loading: false }
    default:
      return state
  }
}

export default function useFetchWhen<T = unknown>(
  url: string | null,
  condition = true,
  query?: string,
): FetchResult<T> {
  const { logout } = useAuth()
  const shouldFetch = Boolean(url) && condition

  const [state, dispatch] = useReducer(reducer<T>, {
    data: null,
    loading: shouldFetch,
    error: null,
  })

  const [reloadToken, setReloadToken] = useState(0)
  const refetch = useCallback(() => setReloadToken((token) => token + 1), [])

  const requestUrl = url ? (query ? `${url}?${query}` : url) : null

  useEffect(() => {
    if (!requestUrl || !condition) {
      dispatch({ type: ACTION.IDLE })
      return
    }

    const controller = new AbortController()
    dispatch({ type: ACTION.API_REQUEST })

    axios<T>(requestUrl, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller.signal,
    })
      .then((res) => {
        dispatch({ type: ACTION.FETCH_DATA, payload: res.data })
      })
      .catch((err: unknown) => {
        if (isCancel(err) || controller.signal.aborted) return

        dispatch({ type: ACTION.ERROR, payload: err })

        if (isAuthError(err)) {
          logout(true)
        } else {
          notifyRequestError(err)
        }
      })

    return () => controller.abort()
  }, [requestUrl, condition, reloadToken, logout])

  return { ...state, refetch }
}
