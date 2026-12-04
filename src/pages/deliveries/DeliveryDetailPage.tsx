import ArrowBack from '@mui/icons-material/ArrowBack'
import DirectionsOutlined from '@mui/icons-material/DirectionsOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import { useEffect } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { PageLoader } from '../../components/common/PageLoader'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import { clearSelectedDelivery, fetchDetailRequest } from '../../redux/reducers/deliveriesSlice'
import {
  addressLines,
  formatDateTime,
  formatMoney,
  orderStatusChipProps,
} from '../orders/orderFormatters'
import { DeliveryActionBar } from './components/DeliveryActionBar'
import { DELIVERY_STATUS_HINT } from './deliveriesTypes'
import { customerName, customerPhone, itemCount, mapsUrl } from './deliveryFormatters'

export function DeliveryDetailPage() {
  const { id } = useParams()
  const orderId = Number(id)
  const dispatch = useAppDispatch()
  const selected = useAppSelector((s) => s.deliveries.selectedDelivery)
  const order = selected.data?.id === orderId ? selected.data : null

  useEffect(() => {
    if (Number.isFinite(orderId)) dispatch(fetchDetailRequest(orderId))
    return () => {
      dispatch(clearSelectedDelivery())
    }
  }, [dispatch, orderId])

  const header = (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 2 }}>
      <IconButton component={RouterLink} to="/deliveries" aria-label="Back to my deliveries" edge="start">
        <ArrowBack />
      </IconButton>
      <Typography variant="h6" sx={{ fontWeight: 700, flexGrow: 1 }}>
        {order ? `#${order.order_number}` : 'Delivery'}
      </Typography>
      {order ? (
        <Chip
          label={orderStatusChipProps(order.status).label}
          color={orderStatusChipProps(order.status).color}
        />
      ) : null}
    </Stack>
  )

  if (!order) {
    return (
      <Box>
        {header}
        <ErrorAlert error={selected.error} />
        <PageLoader loading={selected.pending}>{null}</PageLoader>
      </Box>
    )
  }

  const phone = customerPhone(order)
  const directions = mapsUrl(order.shipping_address)
  const hint = DELIVERY_STATUS_HINT[order.status]
  const items = itemCount(order)
  const addressText = addressLines(order.shipping_address).filter(
    (line) => line !== order.shipping_address?.poc_name && line !== phone,
  )

  return (
    <Box>
      {header}

      {order.status === 'DELIVERED' ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          Delivered {formatDateTime(order.delivered_at)}
        </Alert>
      ) : hint ? (
        <Alert severity={order.status === 'CONFIRMED' ? 'warning' : 'info'} sx={{ mb: 2 }}>
          {hint}
        </Alert>
      ) : null}

      <Card sx={{ p: 2, borderRadius: 3, mb: 2 }}>
        <Typography variant="overline" color="text.secondary">
          Deliver to
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {customerName(order)}
        </Typography>
        {phone ? (
          <Typography variant="body2" color="text.secondary">
            {phone}
          </Typography>
        ) : null}
        <Box sx={{ mt: 1.5 }}>
          {addressText.length ? (
            addressText.map((line) => (
              <Typography key={line} variant="body1">
                {line}
              </Typography>
            ))
          ) : (
            <Typography color="text.secondary">No address on this order</Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button
            fullWidth
            size="large"
            variant="outlined"
            component="a"
            startIcon={<PhoneOutlined />}
            href={phone ? `tel:${phone}` : undefined}
            disabled={!phone}
          >
            Call
          </Button>
          <Button
            fullWidth
            size="large"
            variant="outlined"
            component="a"
            startIcon={<DirectionsOutlined />}
            href={directions ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            disabled={!directions}
          >
            Directions
          </Button>
        </Stack>
      </Card>

      <Card sx={{ p: 2, borderRadius: 3, mb: 2 }}>
        <Typography variant="overline" color="text.secondary">
          {items} {items === 1 ? 'item' : 'items'}
        </Typography>
        <Stack divider={<Divider flexItem />} spacing={1} sx={{ mt: 0.5 }}>
          {order.product_variants.map((v) => (
            <Stack key={v.id} direction="row" spacing={1.5} sx={{ alignItems: 'baseline' }}>
              <Typography sx={{ fontWeight: 700, minWidth: 36 }}>{v.quantity} ×</Typography>
              <Typography sx={{ flexGrow: 1 }}>{v.display_name || v.name}</Typography>
            </Stack>
          ))}
        </Stack>
        <Divider sx={{ my: 1.5 }} />
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 700 }}>{formatMoney(order.total_amount)}</Typography>
          <Chip size="small" color="success" variant="outlined" label="Paid online · nothing to collect" />
        </Stack>
      </Card>

      <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 2 }}>
        Placed {formatDateTime(order.created_at)}
      </Typography>

      <DeliveryActionBar order={order} />
    </Box>
  )
}
