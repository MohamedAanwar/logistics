import { useFormikContext } from 'formik'
import { useEffect } from 'react'

export interface ServerErrorsProps {
  errors?: Record<string, string>
}

const ServerErrors = ({ errors }: ServerErrorsProps) => {
  const { setErrors, setTouched } = useFormikContext()

  useEffect(() => {
    if (!errors || Object.keys(errors).length === 0) return

    setErrors(errors)
    setTouched(
      Object.fromEntries(Object.keys(errors).map((field) => [field, true])),
      false,
    )
  }, [errors, setErrors, setTouched])

  return null
}

export default ServerErrors
