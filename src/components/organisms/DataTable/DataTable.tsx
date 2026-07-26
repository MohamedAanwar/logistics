import {
  Box,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  type Breakpoint,
} from '@mui/material'
import type { ReactNode } from 'react'
import EmptyState from '@/components/atoms/EmptyState/EmptyState'
import ErrorState from '@/components/atoms/ErrorState/ErrorState'

export interface Column<T> {
  field: string
  headerName: string
  width?: number | string
  align?: 'left' | 'center' | 'right'
  hideBelow?: Breakpoint
  renderCell?: (row: T) => ReactNode
}

export interface DataTableProps<T> {
  rows: T[]
  columns: Column<T>[]
  getRowId: (row: T) => string
  loading?: boolean
  error?: unknown
  onRetry?: () => void
  onRowClick?: (row: T) => void
  emptyState?: ReactNode
  skeletonRows?: number
}

function DataTable<T>({
  rows,
  columns,
  getRowId,
  loading = false,
  error,
  onRetry,
  onRowClick,
  emptyState,
  skeletonRows = 8,
}: DataTableProps<T>) {
  const columnDisplay = (column: Column<T>) =>
    column.hideBelow ? { xs: 'none', [column.hideBelow]: 'table-cell' } : undefined

  if (error) {
    return <ErrorState error={error} onRetry={onRetry} />
  }

  if (!loading && rows.length === 0) {
    return (
      <>
        {emptyState ?? (
          <EmptyState title="No results" description="Nothing matches the current filters." />
        )}
      </>
    )
  }

  return (
    <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
      <Table sx={{ minWidth: 560 }}>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                key={column.field}
                align={column.align}
                sx={{ width: column.width, display: columnDisplay(column) }}
              >
                {column.headerName}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {loading
            ? Array.from({ length: skeletonRows }, (_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {columns.map((column) => (
                    <TableCell key={column.field} sx={{ display: columnDisplay(column) }}>
                      <Skeleton variant="text" width="70%" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : rows.map((row) => (
                <TableRow
                  key={getRowId(row)}
                  hover={Boolean(onRowClick)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  sx={{
                    cursor: onRowClick ? 'pointer' : 'default',
                    '&:last-child td': { borderBottom: 0 },
                  }}
                >
                  {columns.map((column) => (
                    <TableCell
                      key={column.field}
                      align={column.align}
                      sx={{ display: columnDisplay(column) }}
                    >
                      {column.renderCell ? (
                        column.renderCell(row)
                      ) : (
                        <Box component="span">
                          {String((row as Record<string, unknown>)[column.field] ?? '—')}
                        </Box>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default DataTable
