import axios, { type AxiosResponse } from 'axios'
import { useEffect, useReducer, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isAuthError } from './apiError'
import { notifyRequestError, notifySuccess } from './notify'

export interface SaveState<TResponse> {
  dataRes: AxiosResponse<TResponse> | null
  loadingRes: boolean
  errorRes: unknown
  payloadRes: unknown
}

export interface UseSaveOptions<TPayload, TResponse = unknown> {
  url: string
  goSave: boolean
  setGoSave: (value: boolean) => void
  newObject?: TPayload
  method?: 'post' | 'put'
  navigateAfter?: string | false
  popup?: boolean
  contentType?: string
  onSuccess?: (response: AxiosResponse<TResponse>) => void
  onError?: (error: unknown) => void
}

export interface UseSaveResult<TResponse> {
  saveState: SaveState<TResponse>
  loading: boolean
}

const ACTION = {
  API_REQUEST: 'api-request',
  FETCH_DATA: 'fetch-data',
  ERROR: 'error',
} as const

type Action<TResponse> =
  | { type: typeof ACTION.API_REQUEST; payload: unknown }
  | { type: typeof ACTION.FETCH_DATA; payload: AxiosResponse<TResponse> }
  | { type: typeof ACTION.ERROR; payload: unknown }

function reducer<TResponse>(
  saveState: SaveState<TResponse>,
  action: Action<TResponse>,
): SaveState<TResponse> {
  switch (action.type) {
    case ACTION.API_REQUEST:
      return {
        ...saveState,
        loadingRes: true,
        errorRes: null,
        dataRes: null,
        payloadRes: action.payload,
      }
    case ACTION.FETCH_DATA:
      return { ...saveState, dataRes: action.payload, loadingRes: false }
    case ACTION.ERROR:
      return { ...saveState, loadingRes: false, errorRes: action.payload }
    default:
      return saveState
  }
}

export default function useSave<TResponse = unknown, TPayload = unknown>({
  url,
  goSave,
  setGoSave,
  newObject,
  method = 'post',
  navigateAfter = '',
  popup = true,
  contentType = 'application/json',
  onSuccess,
  onError,
}: UseSaveOptions<TPayload, TResponse>): UseSaveResult<TResponse> {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [saveState, dispatch] = useReducer(reducer<TResponse>, {
    dataRes: null,
    loadingRes: false,
    errorRes: null,
    payloadRes: null,
  })

  const optionsRef = useRef({ newObject, onSuccess, onError, navigateAfter, popup, method, url })
  optionsRef.current = { newObject, onSuccess, onError, navigateAfter, popup, method, url }

  useEffect(() => {
    if (!goSave) return

    const {
      newObject: payload,
      onSuccess: handleSuccess,
      onError: handleError,
      navigateAfter: redirectTo,
      popup: showPopup,
      method: verb,
      url: endpoint,
    } = optionsRef.current

    dispatch({ type: ACTION.API_REQUEST, payload })
    setGoSave(false)

    axios
      .request<TResponse>({
        url: endpoint,
        method: verb,
        data: payload,
        headers: {
          'Content-Type': contentType,
          Accept: 'application/json',
        },
      })
      .then((res) => {
        dispatch({ type: ACTION.FETCH_DATA, payload: res })

        if (showPopup) {
          const body = res.data as { message?: { message?: string } } | undefined
          notifySuccess(body?.message?.message ?? 'Saved successfully.')
        }

        handleSuccess?.(res)

        if (redirectTo) navigate(redirectTo)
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
  }, [goSave, setGoSave, contentType, navigate, logout])

  return { saveState, loading: saveState.loadingRes }
}
