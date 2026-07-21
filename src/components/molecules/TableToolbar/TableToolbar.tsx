import { Button, Stack } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import type { ReactNode } from 'react'
import SearchField from '@/components/atoms/SearchField/SearchField'

export interface TableToolbarProps {
  search: string
  onSearch: (term: string) => void
  searchPlaceholder?: string
  filters?: ReactNode
  addLabel?: string
  onAdd?: () => void
}

const TableToolbar = ({
  search,
  onSearch,
  searchPlaceholder,
  filters,
  addLabel = 'Add New',
  onAdd,
}: TableToolbarProps) => (
  <Stack
    direction={{ xs: 'column', lg: 'row' }}
    spacing={1.5}
    sx={{
      alignItems: { xs: 'stretch', lg: 'center' },
      justifyContent: 'space-between',
      mb: 2,
    }}
  >
    <SearchField
      value={search}
      onSearch={onSearch}
      placeholder={searchPlaceholder}
      sx={{ maxWidth: { lg: 380 } }}
    />

    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
    >
      {filters}

      {onAdd && (
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onAdd}
          sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        >
          {addLabel}
        </Button>
      )}
    </Stack>
  </Stack>
)

export default TableToolbar
