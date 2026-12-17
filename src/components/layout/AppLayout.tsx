import { Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { useNewOrdersPoll } from '../../hooks/useNewOrdersPoll'
import { NewOrderAlert } from './NewOrderAlert'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppLayout() {
  useNewOrdersPoll()

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <TopBar />
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
          <Outlet />
        </Box>
      </Box>
      <NewOrderAlert />
    </Box>
  )
}
