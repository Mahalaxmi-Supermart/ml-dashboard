import { Box, Button, Stack } from '@mui/material'
import { useEffect, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { ErrorAlert } from '../components/common/ErrorAlert'
import { PageLoader } from '../components/common/PageLoader'
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks'
import { isDeliveryPartnerOnly } from '../pages/login/loginTypes'
import { fetchProfileRequest, logout } from '../redux/reducers/authSlice'

type RoleRouteProps = {
  /** Which app shell this subtree belongs to. */
  view: 'staff' | 'delivery'
  children: ReactNode
}

/** Loads the signed-in user's roles and sends delivery partners to /deliveries, staff to /. */
export function RoleRoute({ view, children }: RoleRouteProps) {
  const dispatch = useAppDispatch()
  const profile = useAppSelector((s) => s.auth.profile)

  useEffect(() => {
    if (!profile.data && !profile.pending && !profile.error) {
      dispatch(fetchProfileRequest())
    }
  }, [dispatch, profile.data, profile.pending, profile.error])

  if (profile.error) {
    return (
      <Box sx={{ p: 3, maxWidth: 480, mx: 'auto' }}>
        <ErrorAlert error={profile.error} sx={{ mb: 2 }} />
        <Stack direction="row" spacing={1}>
          <Button variant="contained" onClick={() => dispatch(fetchProfileRequest())}>
            Retry
          </Button>
          <Button onClick={() => dispatch(logout())}>Log out</Button>
        </Stack>
      </Box>
    )
  }

  if (!profile.data) {
    return <PageLoader loading>{null}</PageLoader>
  }

  const deliveryOnly = isDeliveryPartnerOnly(profile.data)
  if (view === 'staff' && deliveryOnly) return <Navigate to="/deliveries" replace />
  if (view === 'delivery' && !deliveryOnly) return <Navigate to="/" replace />
  return children
}
