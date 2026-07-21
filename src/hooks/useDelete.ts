import axios, { type AxiosResponse } from 'axios'
import { useEffect, useReducer, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { isAuthError } from './apiError'
import { notifyRequestError, notifySuccess } from './notify'

export interface DeleteState<TResponse> {
  dataRes: AxiosResponse<TResponse> | null
  loadingRes: boolean
  errorRes: unknown
}

export interface UseDeleteOptions<TPayload, TResponse = unknown> {
  url: string
  goDelete: boolean
  setGoDelete: (value: boolean) => void
  popup?: boolean
  payload?: TPayload
  onSuccess?: (response: AxiosResponse<TResponse>) => void
  onError?: (error: unknown) => void
}

export interface UseDeleteResult<TResponse> {
  deleteState: DeleteState<TResponse>
  loading: boolean
}

const ACTION = {
  API_REQUEST: 'api-request',
  DELETE_SUCCESS: 'delete-success',
  ERROR: 'error',
} as const

type Action<TResponse> =
  | { type: typeof ACTION.API_REQUEST }
  | { type: typeof ACTION.DELETE_SUCCESS; payload: AxiosResponse<TResponse> }
  | { type: typeof ACTION.ERROR; payload: unknown }

function reducer<TResponse>(
  deleteState: DeleteState<TResponse>,
  action: Action<TResponse>,
): DeleteState<TResponse> {
  switch (action.type) {
    case ACTION.API_REQUEST:
      return { ...deleteState, loadingRes: true, errorRes: null }
    case ACTION.DELETE_SUCCESS:
      return { ...deleteState, dataRes: action.payload, loadingRes: false }
    case ACTION.ERROR:
      return { ...deleteState, loadingRes: false, errorRes: action.payload }
    default:
      return deleteState
  }
}

export default function useDelete<TResponse = unknown, TPayload = unknown>({
  url,
  goDelete,
  setGoDelete,
  popup = true,
  payload,
  onSuccess,
  onError,
}: UseDeleteOptions<TPayload, TResponse>): UseDeleteResult<TResponse> {
  const { logout } = useAuth()

  const [deleteState, dispatch] = useReducer(reducer<TResponse>, {
    dataRes: null,
    loadingRes: false,
    errorRes: null,
  })

  const optionsRef = useRef({ url, payload, popup, onSuccess, onError })
  optionsRef.current = { url, payload, popup, onSuccess, onError }

  useEffect(() => {
    if (!goDelete) return

    const {
      url: endpoint,
      payload: body,
      popup: showPopup,
      onSuccess: handleSuccess,
      onError: handleError,
    } = optionsRef.current

    dispatch({ type: ACTION.API_REQUEST })
    setGoDelete(false)

    axios
      .delete<TResponse>(endpoint, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        data: body,
      })
      .then((res) => {
        dispatch({ type: ACTION.DELETE_SUCCESS, payload: res })

        if (showPopup) {
          const responseBody = res.data as { message?: { message?: string } } | undefined
          notifySuccess(responseBody?.message?.message ?? 'Deleted successfully.')
        }

        handleSuccess?.(res)
      })
      .catch((err: unknown) => {
        dispatch({ type: ACTION.ERROR, payload: err })

        if (isAuthError(err)) {
          logout(true)
        } else {
          notifyRequestError(err)
          handleError?.(err)
        }
      })
  }, [goDelete, setGoDelete, logout])

  return { deleteState, loading: deleteState.loadingRes }
}
