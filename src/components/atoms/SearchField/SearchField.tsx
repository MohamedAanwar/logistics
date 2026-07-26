import { InputAdornment, TextField, type TextFieldProps } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import { useEffect, useRef, useState } from 'react'
import useDebounce from '@/hooks/useDebounce'

export interface SearchFieldProps extends Omit<TextFieldProps, 'onChange' | 'value'> {
  value: string
  onSearch: (term: string) => void
  debounceMs?: number
}

const SearchField = ({
  value,
  onSearch,
  debounceMs = 400,
  placeholder = 'Search anything',
  ...props
}: SearchFieldProps) => {
  const [term, setTerm] = useState(value)
  const debouncedTerm = useDebounce(term, debounceMs)

  const settledTerm = useRef(value)
  const onSearchRef = useRef(onSearch)
  onSearchRef.current = onSearch

  useEffect(() => {
    if (debouncedTerm === settledTerm.current) return
    settledTerm.current = debouncedTerm
    onSearchRef.current(debouncedTerm)
  }, [debouncedTerm])

  useEffect(() => {
    if (value === settledTerm.current) return
    settledTerm.current = value
    setTerm(value)
  }, [value])

  return (
    <TextField
      value={term}
      onChange={(event) => setTerm(event.target.value)}
      placeholder={placeholder}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
            </InputAdornment>
          ),
          sx: { borderRadius: 999 },
        },
      }}
      {...props}
    />
  )
}

export default SearchField
