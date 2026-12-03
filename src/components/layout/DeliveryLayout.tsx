import Logout from '@mui/icons-material/Logout'
import { AppBar, Box, IconButton, Toolbar, Typography } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import { logout } from '../../redux/reducers/authSlice'

/** Phone-first shell for delivery partners: no sidebar, narrow content column. */
export function DeliveryLayout() {
  const dispatch = useAppDispatch()
  const profile = useAppSelector((s) => s.auth.profile.data)
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ')

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
      >
        <Toolbar sx={{ gap: 1, px: 2 }}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, letterSpacing: 0.4, lineHeight: 1.2 }}>
              MAHALAXMI
            </Typography>
            {name ? (
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {name}
              </Typography>
            ) : null}
          </Box>
          <IconButton aria-label="Log out" onClick={() => dispatch(logout())}>
            <Logout />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Box component="main" sx={{ maxWidth: 640, mx: 'auto', px: 2, py: 2 }}>
        <Outlet />
      </Box>
    </Box>
  )
}
