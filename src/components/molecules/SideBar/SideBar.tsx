import {
  Box,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material'
import { NavLink, useLocation } from 'react-router-dom'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined'
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined'
import DirectionsBusFilledOutlinedIcon from '@mui/icons-material/DirectionsBusFilledOutlined'
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import ChevronLeftOutlinedIcon from '@mui/icons-material/ChevronLeftOutlined'
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined'
import { useContext } from 'react'
import Logo from '@/components/atoms/Logo/Logo'
import { ColorModeContext } from '@/theme'
import { useAuth } from '@/context/AuthContext'

interface NavItem {
  label: string
  to: string
  icon: typeof DashboardOutlinedIcon
}

interface NavSection {
  heading: string
  items: NavItem[]
}

const SECTIONS: NavSection[] = [
  {
    heading: 'Menu',
    items: [
      { label: 'Dashboard', to: '/', icon: DashboardOutlinedIcon },
      { label: 'Trips', to: '/trips', icon: LocalShippingOutlinedIcon },
      { label: 'Shipment Types', to: '/shipment-types', icon: CategoryOutlinedIcon },
    ],
  },
  {
    heading: 'Fleet',
    items: [
      { label: 'Vehicles', to: '/vehicles', icon: DirectionsBusFilledOutlinedIcon },
      { label: 'Drivers', to: '/drivers', icon: BadgeOutlinedIcon },
    ],
  },
  {
    heading: 'Others',
    items: [{ label: 'Clients', to: '/clients', icon: GroupsOutlinedIcon }],
  },
]

const SectionHeading = ({ children }: { children: string }) => (
  <Typography
    variant="caption"
    sx={{
      px: 2,
      pt: 2.5,
      pb: 1,
      display: 'block',
      fontWeight: 600,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      color: 'text.disabled',
    }}
  >
    {children}
  </Typography>
)

export const SIDEBAR_WIDTH = 268
export const SIDEBAR_COLLAPSED_WIDTH = 84

export interface SideBarProps {
  onNavigate?: () => void
  collapsed?: boolean
  onToggleCollapse?: () => void
}

const SideBar = ({ onNavigate, collapsed = false, onToggleCollapse }: SideBarProps) => {
  const { pathname } = useLocation()
  const { mode, toggleColorMode } = useContext(ColorModeContext)
  const { logout } = useAuth()

  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  const itemStyles = (active: boolean) => ({
    borderRadius: 2.5,
    mx: 1.5,
    mb: 0.5,
    py: 1.15,
    justifyContent: collapsed ? 'center' : 'flex-start',
    color: active ? 'primary.contrastText' : 'text.secondary',
    backgroundColor: active ? 'primary.main' : 'transparent',
    '&:hover': {
      backgroundColor: active ? 'primary.dark' : 'action.hover',
    },
    '& .MuiListItemIcon-root': {
      minWidth: collapsed ? 0 : 36,
      color: 'inherit',
    },
  })

  return (
    <Stack
      sx={{
        width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH,
        height: '100%',
        overflowX: 'hidden',
        backgroundColor: 'background.paper',
        borderRight: (theme) => `1px solid ${theme.palette.divider}`,
        transition: (theme) =>
          theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
      }}
    >
      <Stack
        direction="row"
        sx={{
          p: 2.5,
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
        }}
      >
        <Logo compact={collapsed} />

        {onToggleCollapse && !collapsed && (
          <IconButton size="small" onClick={onToggleCollapse} aria-label="Collapse sidebar">
            <ChevronLeftOutlinedIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>

      {onToggleCollapse && collapsed && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pb: 1 }}>
          <IconButton size="small" onClick={onToggleCollapse} aria-label="Expand sidebar">
            <ChevronRightOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        {SECTIONS.map((section) => (
          <Box key={section.heading}>
            {collapsed ? (
              <Divider sx={{ mx: 2, my: 1.5 }} />
            ) : (
              <SectionHeading>{section.heading}</SectionHeading>
            )}

            <List disablePadding>
              {section.items.map((item) => {
                const active = isActive(item.to)
                const Icon = item.icon

                return (
                  <Tooltip
                    key={item.to}
                    title={item.label}
                    placement="right"
                    disableHoverListener={!collapsed}
                  >
                    <ListItemButton
                      component={NavLink}
                      to={item.to}
                      onClick={onNavigate}
                      sx={itemStyles(active)}
                    >
                      <ListItemIcon>
                        <Icon fontSize="small" />
                      </ListItemIcon>
                      {!collapsed && (
                        <ListItemText
                          primary={item.label}
                          slotProps={{
                            primary: { sx: { fontSize: 14, fontWeight: active ? 600 : 500 } },
                          }}
                        />
                      )}
                    </ListItemButton>
                  </Tooltip>
                )
              })}
            </List>
          </Box>
        ))}
      </Box>

      <Divider sx={{ mx: 2 }} />

      <Box sx={{ pb: 2, pt: collapsed ? 1.5 : 0 }}>
        {!collapsed && <SectionHeading>Preferences</SectionHeading>}

        <Tooltip title="Dark Mode" placement="right" disableHoverListener={!collapsed}>
          <ListItemButton sx={itemStyles(false)} onClick={toggleColorMode}>
            <ListItemIcon>
              <DarkModeOutlinedIcon fontSize="small" />
            </ListItemIcon>
            {!collapsed && (
              <>
                <ListItemText
                  primary="Dark Mode"
                  slotProps={{ primary: { sx: { fontSize: 14 } } }}
                />
                <Switch
                  size="small"
                  checked={mode === 'dark'}
                  slotProps={{ input: { 'aria-label': 'Toggle dark mode' } }}
                />
              </>
            )}
          </ListItemButton>
        </Tooltip>

        <Tooltip title="Sign out" placement="right" disableHoverListener={!collapsed}>
          <ListItemButton sx={itemStyles(false)} onClick={() => logout()}>
            <ListItemIcon>
              <LogoutOutlinedIcon fontSize="small" />
            </ListItemIcon>
            {!collapsed && (
              <ListItemText primary="Sign out" slotProps={{ primary: { sx: { fontSize: 14 } } }} />
            )}
          </ListItemButton>
        </Tooltip>
      </Box>
    </Stack>
  )
}

export default SideBar
