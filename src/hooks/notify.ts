import { toast, type ToastOptions } from 'react-toastify'
import { getErrorMessage, getValidationMessages } from './apiError'

export const TOAST_OPTIONS: ToastOptions = {
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnFocusLoss: false,
  pauseOnHover: true,
  draggable: true,
  theme: 'colored',
}

export function notifyRequestError(error: unknown): void {
  const validationMessages = getValidationMessages(error)

  if (validationMessages.length > 0) {
    validationMessages.forEach((message) => toast.error(message, TOAST_OPTIONS))
    return
  }

  toast.error(getErrorMessage(error), TOAST_OPTIONS)
}

export function notifySuccess(message: string): void {
  toast.success(message, TOAST_OPTIONS)
}
