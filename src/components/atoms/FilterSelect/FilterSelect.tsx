import { MenuItem, Stack, TextField, Typography } from '@mui/material'
import type { Option } from '@/types/common'

export interface FilterSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: Option[]
  allLabel?: string
  minWidth?: number
}

const FilterSelect = ({
  label,
  value,
  onChange,
  options,
  allLabel = 'All',
  minWidth = 150,
}: FilterSelectProps) => (
  <TextField
    select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    sx={{ minWidth, width: 'auto' }}
    slotProps={{
      select: {
        displayEmpty: true,
        renderValue: (selected) => {
          const current = options.find((option) => option.id === selected)
          return (
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
                {current?.label ?? allLabel}
              </Typography>
            </Stack>
          )
        },
      },
    }}
  >
    <MenuItem value="">{allLabel}</MenuItem>
    {options.map((option) => (
      <MenuItem key={option.id} value={option.id}>
        {option.label}
      </MenuItem>
    ))}
  </TextField>
)

export default FilterSelect
