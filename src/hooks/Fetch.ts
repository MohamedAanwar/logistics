import axios from 'axios'
import { clearSession } from '../context/session'
import { isAuthError } from './apiError'
import { notifyRequestError } from './notify'

type Setter<T> = (value: T) => void

export const Fetch = async <T = unknown>(
  url: string | null,
  setNewData: Setter<T | null>,
  query?: string | null,
  setLoading?: Setter<boolean> | null,
  setError?: Setter<unknown> | null,
): Promise<T | null> => {
  if (!url) return null

  if (setLoading) setLoading(true)

  try {
    const res = await axios<T>(query ? `${url}${query}` : url, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    })

    setNewData(res.data)
    return res.data
  } catch (err) {
    notifyRequestError(err)
    if (setError) setError(err)
    setNewData(null)

    if (isAuthError(err)) {
      clearSession()
      window.location.href = '/login'
    }

    return null
  } finally {
    if (setLoading) setLoading(false)
  }
}

export default Fetch
