import { ThemeProvider, createTheme } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DataTable, { type Column } from './DataTable'

interface Row {
  id: string
  name: string
  city: string
}

const columns: Column<Row>[] = [
  { field: 'name', headerName: 'Name' },
  { field: 'city', headerName: 'City' },
]

const rows: Row[] = [
  { id: '1', name: 'Nile Freight', city: 'Cairo' },
  { id: '2', name: 'Delta Cargo', city: 'Alexandria' },
]

function renderTable(ui: React.ReactElement) {
  return render(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>)
}

describe('DataTable', () => {
  it('renders a row per record', () => {
    renderTable(<DataTable rows={rows} columns={columns} getRowId={(row) => row.id} />)

    expect(screen.getByText('Nile Freight')).toBeInTheDocument()
    expect(screen.getByText('Alexandria')).toBeInTheDocument()
  })

  it('shows skeleton rows while loading, and no empty state', () => {
    renderTable(<DataTable rows={[]} columns={columns} getRowId={(row) => row.id} loading />)

    expect(screen.queryByText(/no results/i)).not.toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('shows the empty state only once loading has finished', () => {
    renderTable(<DataTable rows={[]} columns={columns} getRowId={(row) => row.id} />)

    expect(screen.getByText(/no results/i)).toBeInTheDocument()
  })

  it('shows the error state instead of the table, and retries on demand', async () => {
    const onRetry = vi.fn()
    renderTable(
      <DataTable
        rows={[]}
        columns={columns}
        getRowId={(row) => row.id}
        error={new Error('Network unreachable')}
        onRetry={onRetry}
      />,
    )

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByText('Network unreachable')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('prefers the error state over rows that are already loaded', () => {
    renderTable(
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        error={new Error('Stale data')}
      />,
    )

    expect(screen.queryByText('Nile Freight')).not.toBeInTheDocument()
  })

  it('calls onRowClick with the clicked record', async () => {
    const onRowClick = vi.fn()
    renderTable(
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowClick={onRowClick}
      />,
    )

    await userEvent.click(screen.getByText('Delta Cargo'))
    expect(onRowClick).toHaveBeenCalledWith(rows[1])
  })

  it('renders custom cell content when a column provides it', () => {
    renderTable(
      <DataTable
        rows={rows}
        columns={[{ field: 'name', headerName: 'Name', renderCell: (row) => `${row.name}!` }]}
        getRowId={(row) => row.id}
      />,
    )

    expect(screen.getByText('Nile Freight!')).toBeInTheDocument()
  })
})
