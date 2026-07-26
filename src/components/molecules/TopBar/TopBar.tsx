import {
  Avatar,
  Badge,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import { useContext, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import SearchField from '@/components/atoms/SearchField/SearchField'
import { useAuth } from '@/context/AuthContext'
import { ColorModeContext } from '@/theme'
import { initials } from '@/utils/format'

const TITLES: [string, string][] = [
  ['/trips', 'Trips'],
  ['/clients', 'Clients'],
  ['/vehicles', 'Vehicles'],
  ['/drivers', 'Drivers'],
  ['/shipment-types', 'Shipment Types'],
]

function titleFor(pathname: string): string | null {
  return TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? null
}

export interface TopBarProps {
  onMenuClick: () => void
}

const TopBar = ({ onMenuClick }: TopBarProps) => {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { mode, toggleColorMode } = useContext(ColorModeContext)

  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const title = titleFor(pathname)

  const handleSearch = (term: string) => {
    if (term.trim()) navigate(`/trips?search=${encodeURIComponent(term.trim())}`)
  }

  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        alignItems: 'center',
        px: { xs: 2, md: 3 },
        py: 1.75,
        backgroundColor: 'background.paper',
        borderBottom: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      {!isDesktop && (
        <IconButton onClick={onMenuClick} edge="start" aria-label="Open navigation">
          <MenuIcon />
        </IconButton>
      )}

      <Box sx={{ minWidth: 0, flexShrink: 0 }}>
        {title ? (
          <Typography variant="h1" noWrap>
            {title}
          </Typography>
        ) : (
          <>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', lineHeight: 1.2 }}
            >
              Welcome,
            </Typography>
            <Typography variant="h2" noWrap>
              {user?.name.split(' ')[0] ?? 'there'}
            </Typography>
          </>
        )}
      </Box>

      <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
        {isDesktop && (
          <SearchField
            value=""
            onSearch={handleSearch}
            placeholder="Search trips…"
            sx={{ maxWidth: 420 }}
          />
        )}
      </Box>

      <Stack direction="row" spacing={{ xs: 0.5, md: 1.5 }} sx={{ alignItems: 'center' }}>
        <IconButton aria-label="Notifications">
          <Badge color="error" variant="dot">
            <NotificationsNoneOutlinedIcon />
          </Badge>
        </IconButton>

        <Stack
          direction="row"
          spacing={1}
          onClick={(event) => setMenuAnchor(event.currentTarget)}
          sx={{ alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}
          role="button"
          aria-label="Account menu"
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: user?.avatarColor,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {initials(user?.name ?? '')}
          </Avatar>

          {isDesktop && (
            <>
              <Typography variant="h5" noWrap>
                {user?.name}
              </Typography>
              <KeyboardArrowDownIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
            </>
          )}
        </Stack>
      </Stack>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 220, mt: 1 } } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="h5">{user?.name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>

        <Divider />

        <MenuItem onClick={toggleColorMode}>
          <ListItemIcon>
            <DarkModeOutlinedIcon fontSize="small" />
          </ListItemIcon>
          {mode === 'dark' ? 'Light mode' : 'Dark mode'}
        </MenuItem>

        <MenuItem
          onClick={() => {
            setMenuAnchor(null)
            logout()
          }}
        >
          <ListItemIcon>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>
    </Stack>
  )
}

export default TopBar
