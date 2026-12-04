import { Button, Card, Chip, Link, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { ErrorAlert } from '../../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../../hooks/reduxHooks'
import {
  assignDeliveryPartnerRequest,
  clearAssignDeliveryPartner,
} from '../../../redux/reducers/ordersSlice'
import { shipmentStatusChipProps } from '../orderFormatters'
import { DELIVERY_ASSIGNABLE_STATUSES, type OrderDetail } from '../ordersTypes'
import { DetailField } from './DetailField'

interface OrderDeliveryCardProps {
  order: OrderDetail
}

/** Shows the assigned delivery partner and lets staff assign or change one. */
export function OrderDeliveryCard({ order }: OrderDeliveryCardProps) {
  const dispatch = useAppDispatch()
  const partners = useAppSelector((s) => s.orders.deliveryPartnersList)
  const assign = useAppSelector((s) => s.orders.assignDeliveryPartner)
  const [selected, setSelected] = useState<number | ''>('')
  const shipment = order.shipment
  const canAssign = DELIVERY_ASSIGNABLE_STATUSES.includes(order.status)
  const shipChip = shipmentStatusChipProps(shipment?.status ?? null)

  return (
    <Card sx={{ p: 3, borderRadius: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Delivery
      </Typography>
      {shipment ? (
        <Stack spacing={1.5} sx={{ mb: canAssign ? 2 : 0 }}>
          <DetailField label="Delivery partner">
            {shipment.user_name ?? `User #${shipment.user_id}`}
          </DetailField>
          {shipment.user_phone ? (
            <DetailField label="Phone">
              <Link href={`tel:${shipment.user_phone}`}>{shipment.user_phone}</Link>
            </DetailField>
          ) : null}
          <DetailField label="Tracking number">{shipment.tracking_number ?? '—'}</DetailField>
          {shipChip ? (
            <Chip
              size="small"
              label={shipChip.label}
              color={shipChip.color}
              variant="outlined"
              sx={{ width: 'fit-content' }}
            />
          ) : null}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mb: canAssign ? 2 : 0 }}>
          {canAssign
            ? 'No delivery partner assigned yet. Assign one before sending the order out.'
            : order.status === 'PENDING'
              ? 'A delivery partner can be assigned once the order is paid.'
              : 'No delivery partner was assigned.'}
        </Typography>
      )}

      {canAssign ? (
        <>
          <ErrorAlert
            error={assign.error}
            onClose={() => dispatch(clearAssignDeliveryPartner())}
            sx={{ mb: 2 }}
          />
          <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
            <TextField
              select
              size="small"
              label={shipment ? 'Change partner' : 'Assign partner'}
              value={selected}
              onChange={(e) => setSelected(Number(e.target.value))}
              disabled={assign.pending || partners.pending}
              sx={{ flex: 1 }}
              helperText={
                partners.error
                  ? partners.error
                  : !partners.pending && partners.data.length === 0
                    ? 'No delivery partners yet. Invite one under Delivery Partners.'
                    : ' '
              }
            >
              {partners.data
                .filter((p) => p.id !== shipment?.user_id)
                .map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                    {p.phone ? ` · ${p.phone}` : ''}
                  </MenuItem>
                ))}
            </TextField>
            <Button
              variant="contained"
              disabled={assign.pending || selected === ''}
              onClick={() => {
                if (selected !== '') {
                  dispatch(assignDeliveryPartnerRequest({ orderId: order.id, userId: selected }))
                }
              }}
            >
              {shipment ? 'Change' : 'Assign'}
            </Button>
          </Stack>
        </>
      ) : null}
    </Card>
  )
}
