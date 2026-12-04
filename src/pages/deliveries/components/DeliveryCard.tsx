import DirectionsOutlined from '@mui/icons-material/DirectionsOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import { Box, Button, Card, CardActionArea, Chip, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { formatDateTime, formatMoney, orderStatusChipProps } from '../../orders/orderFormatters'
import type { Order } from '../../orders/ordersTypes'
import { customerName, customerPhone, itemCount, mapsUrl, shortAddress } from '../deliveryFormatters'

interface DeliveryCardProps {
  order: Order
}

/** One assigned order: tap for details; call and directions without opening it. */
export function DeliveryCard({ order }: DeliveryCardProps) {
  const chip = orderStatusChipProps(order.status)
  const phone = customerPhone(order)
  const directions = mapsUrl(order.shipping_address)
  const items = itemCount(order)
  const completed = order.status === 'DELIVERED'

  return (
    <Card sx={{ borderRadius: 3 }}>
      <CardActionArea component={RouterLink} to={`/deliveries/${order.id}`} sx={{ p: 2 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="subtitle2" color="text.secondary">
            #{order.order_number}
          </Typography>
          <Chip size="small" label={chip.label} color={chip.color} />
        </Stack>
        <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
          {customerName(order)}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {shortAddress(order.shipping_address) || 'No address'}
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {items} {items === 1 ? 'item' : 'items'} · {formatMoney(order.total_amount)}
          {completed ? ` · ${formatDateTime(order.updated_at)}` : ''}
        </Typography>
      </CardActionArea>
      {completed ? null : (
        <Box sx={{ display: 'flex', gap: 1, px: 2, pb: 2 }}>
          <Button
            fullWidth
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
        </Box>
      )}
    </Card>
  )
}
