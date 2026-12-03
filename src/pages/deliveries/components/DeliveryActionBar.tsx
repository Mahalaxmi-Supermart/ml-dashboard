import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import { useState } from 'react'
import { ErrorAlert } from '../../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../../hooks/reduxHooks'
import {
  clearUpdateDelivery,
  updateDeliveryRequest,
} from '../../../redux/reducers/deliveriesSlice'
import type { OrderDetail } from '../../orders/ordersTypes'
import { DELIVERY_ACTIONS } from '../deliveriesTypes'

interface DeliveryActionBarProps {
  order: OrderDetail
}

/** Sticky bottom button for the partner's next step, with a confirm dialog. */
export function DeliveryActionBar({ order }: DeliveryActionBarProps) {
  const dispatch = useAppDispatch()
  const update = useAppSelector((s) => s.deliveries.updateDelivery)
  const [confirming, setConfirming] = useState(false)
  const action = DELIVERY_ACTIONS[order.status]
  if (!action) return null

  const confirm = () => {
    setConfirming(false)
    dispatch(updateDeliveryRequest({ orderId: order.id, status: action.to }))
  }

  return (
    <>
      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          mx: -2,
          px: 2,
          py: 2,
          bgcolor: 'background.default',
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <ErrorAlert
          error={update.error}
          onClose={() => dispatch(clearUpdateDelivery())}
          sx={{ mb: 1.5 }}
        />
        <Button
          fullWidth
          size="large"
          variant="contained"
          disabled={update.pending}
          onClick={() => setConfirming(true)}
          sx={{ py: 1.5, fontSize: '1rem', fontWeight: 700 }}
        >
          {update.pending ? 'Updating…' : action.label}
        </Button>
      </Box>
      <Dialog open={confirming} onClose={() => setConfirming(false)} fullWidth maxWidth="xs">
        <DialogTitle>{action.confirmTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText>{action.confirmText}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>Not yet</Button>
          <Button variant="contained" onClick={confirm}>
            {action.label}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
