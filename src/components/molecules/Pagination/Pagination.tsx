import { MenuItem, Pagination as MuiPagination, Stack, TextField, Typography } from '@mui/material'
import type { PageMeta } from '@/types/common'

const PAGE_SIZES = [10, 25, 50]

export interface PaginationProps {
  meta: PageMeta | null
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  disabled?: boolean
}

const Pagination = ({
  meta,
  onPageChange,
  onPageSizeChange,
  disabled = false,
}: PaginationProps) => {
  if (!meta || meta.total === 0) return null

  const firstRow = (meta.page - 1) * meta.pageSize + 1
  const lastRow = Math.min(meta.page * meta.pageSize, meta.total)

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ alignItems: 'center', justifyContent: 'space-between', pt: 2 }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Showing {firstRow}–{lastRow} of {meta.total}
        </Typography>

        <TextField
          select
          size="small"
          value={meta.pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          disabled={disabled}
          sx={{ width: 88 }}
          aria-label="Rows per page"
        >
          {PAGE_SIZES.map((size) => (
            <MenuItem key={size} value={size}>
              {size}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <MuiPagination
        count={meta.totalPages}
        page={meta.page}
        onChange={(_event, page) => onPageChange(page)}
        disabled={disabled}
        shape="rounded"
        color="primary"
        siblingCount={0}
        boundaryCount={1}
      />
    </Stack>
  )
}

export default Pagination
