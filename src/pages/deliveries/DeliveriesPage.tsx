import Refresh from '@mui/icons-material/Refresh'
import { Box, IconButton, Stack, Tab, Tabs, Typography } from '@mui/material'
import { useEffect } from 'react'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { PageLoader } from '../../components/common/PageLoader'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import { fetchListRequest } from '../../redux/reducers/deliveriesSlice'
import { DeliveryCard } from './components/DeliveryCard'
import type { DeliveryTab } from './deliveriesTypes'

const EMPTY_TEXT: Record<DeliveryTab, string> = {
  active: 'No deliveries assigned to you right now.',
  completed: 'Delivered orders will show up here.',
}

export function DeliveriesPage() {
  const dispatch = useAppDispatch()
  const tab = useAppSelector((s) => s.deliveries.tab)
  const list = useAppSelector((s) => s.deliveries.deliveriesList)

  useEffect(() => {
    dispatch(fetchListRequest(tab))
    // Refresh when the partner comes back to the tab (e.g. after a call or Maps).
    const onVisible = () => {
      if (document.visibilityState === 'visible') dispatch(fetchListRequest(tab))
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [dispatch, tab])

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', mb: 1 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, flexGrow: 1 }}>
          My deliveries
        </Typography>
        <IconButton
          aria-label="Refresh"
          onClick={() => dispatch(fetchListRequest(tab))}
          disabled={list.pending}
        >
          <Refresh />
        </IconButton>
      </Stack>
      <Tabs
        value={tab}
        onChange={(_e, value: DeliveryTab) => dispatch(fetchListRequest(value))}
        variant="fullWidth"
        sx={{ mb: 2 }}
      >
        <Tab value="active" label="Active" />
        <Tab value="completed" label="Completed" />
      </Tabs>

      <ErrorAlert error={list.error} sx={{ mb: 2 }} />
      <PageLoader loading={list.pending && list.data.length === 0}>
        {list.data.length === 0 && !list.error ? (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
            {EMPTY_TEXT[tab]}
          </Typography>
        ) : (
          <Stack spacing={2}>
            {list.data.map((order) => (
              <DeliveryCard key={order.id} order={order} />
            ))}
          </Stack>
        )}
      </PageLoader>
    </Box>
  )
}
