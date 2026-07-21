import { IconButton, Stack, Tooltip } from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'

export interface RowActionsProps {
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  deleteDisabledReason?: string
}

const RowActions = ({ onView, onEdit, onDelete, deleteDisabledReason }: RowActionsProps) => (
  <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
    {onView && (
      <Tooltip title="View details">
        <IconButton size="small" onClick={onView} aria-label="View details">
          <VisibilityOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        </IconButton>
      </Tooltip>
    )}

    {onEdit && (
      <Tooltip title="Edit">
        <IconButton size="small" onClick={onEdit} aria-label="Edit">
          <EditOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        </IconButton>
      </Tooltip>
    )}

    {onDelete && (
      <Tooltip title={deleteDisabledReason || 'Delete'}>
        <span>
          <IconButton
            size="small"
            onClick={onDelete}
            disabled={Boolean(deleteDisabledReason)}
            aria-label="Delete"
          >
            <DeleteOutlineIcon fontSize="small" sx={{ color: 'error.main' }} />
          </IconButton>
        </span>
      </Tooltip>
    )}
  </Stack>
)

export default RowActions
