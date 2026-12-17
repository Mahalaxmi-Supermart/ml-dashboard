import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import {
  clearSelectedOrder,
  clearUpdateOrder,
  fetchDeliveryPartnersRequest,
  fetchDetailRequest,
  updateOrderRequest,
} from '../../redux/reducers/ordersSlice'
import { DetailField } from './components/DetailField'
import { OrderDeliveryCard } from './components/OrderDeliveryCard'
import {
  addressLines,
  formatDateTime,
  formatMoney,
  orderStatusChipProps,
  orderStatusLabel,
  paymentStatusColor,
  refundStatusLabel,
} from './orderFormatters'
import {
  ORDER_STATUS_ACTIONS,
  type OrderStatusAction,
  type OrderStatusHistoryEntry,
} from './ordersTypes'

function actorLabel(entry: OrderStatusHistoryEntry, deliveryUserId: number | null): string {
  switch (entry.actor_type) {
    case 'CUSTOMER':
      return 'Customer'
    case 'USER':
      return entry.actor_id != null && entry.actor_id === deliveryUserId ? 'Delivery partner' : 'Staff'
    default:
      return 'System'
  }
}

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { selectedOrder, updateOrder } = useAppSelector((s) => s.orders)
  const [confirmAction, setConfirmAction] = useState<OrderStatusAction | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const orderId = id ? Number.parseInt(id, 10) : NaN

  useEffect(() => {
    if (!Number.isNaN(orderId)) dispatch(fetchDetailRequest(orderId))
    dispatch(fetchDeliveryPartnersRequest())
    return () => {
      dispatch(clearSelectedOrder())
    }
  }, [orderId, dispatch])

  const order = selectedOrder.data
  const busy = updateOrder.pending
  const actions = order ? ORDER_STATUS_ACTIONS[order.status] ?? [] : []
  const statusChip = order ? orderStatusChipProps(order.status) : null

  const runAction = (action: OrderStatusAction, note?: string) => {
    if (!order) return
    dispatch(updateOrderRequest({ orderId: order.id, status: action.to, note }))
  }

  return (
    <Stack spacing={3}>
      <Stack spacing={0.5}>
        <Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/orders')}
            sx={{ color: 'text.secondary', ml: -1 }}
          >
            Back to orders
          </Button>
        </Box>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              {order?.order_number ?? `Order #${id}`}
            </Typography>
            {statusChip ? <Chip label={statusChip.label} color={statusChip.color} /> : null}
          </Stack>
          {order && actions.length > 0 ? (
            <Stack direction="row" spacing={1}>
              {actions.map((action) => (
                <Button
                  key={action.to}
                  variant={action.destructive ? 'outlined' : 'contained'}
                  color={action.destructive ? 'error' : 'primary'}
                  disabled={busy}
                  onClick={() => {
                    dispatch(clearUpdateOrder())
                    if (action.destructive) {
                      setCancelReason('')
                      setConfirmAction(action)
                    } else {
                      runAction(action)
                    }
                  }}
                >
                  {busy ? <CircularProgress size={18} color="inherit" /> : action.label}
                </Button>
              ))}
            </Stack>
          ) : null}
        </Stack>
        <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'text.secondary' }}>
          <Link component={RouterLink} to="/" underline="hover" color="inherit">
            Dashboard
          </Link>
          <Link component={RouterLink} to="/orders" underline="hover" color="inherit">
            Orders
          </Link>
          <Typography color="text.primary">#{id}</Typography>
        </Breadcrumbs>
      </Stack>

      <ErrorAlert error={updateOrder.error} onClose={() => dispatch(clearUpdateOrder())} />

      {selectedOrder.pending && !order ? (
        <Card sx={{ p: 8, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Card>
      ) : order ? (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={3}>
              <Card sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Items
                </Typography>
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Item</TableCell>
                        <TableCell>SKU</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {order.product_variants.map((v) => (
                        <TableRow key={v.id}>
                          <TableCell>
                            {v.display_name?.trim() || v.name}
                            {v.product_name && v.product_name !== v.name ? (
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                {v.product_name}
                              </Typography>
                            ) : null}
                          </TableCell>
                          <TableCell>{v.sku ?? '—'}</TableCell>
                          <TableCell align="right">{v.quantity}</TableCell>
                          <TableCell align="right">{formatMoney(v.unit_price)}</TableCell>
                          <TableCell align="right">{formatMoney(v.total_price)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Stack spacing={0.5} sx={{ alignItems: 'flex-end' }}>
                  <Typography variant="body2" color="text.secondary">
                    Subtotal: {formatMoney(order.subtotal_amount)}
                  </Typography>
                  {order.discount_amount && Number.parseFloat(order.discount_amount) > 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Discount: −{formatMoney(order.discount_amount)}
                    </Typography>
                  ) : null}
                  <Typography variant="body2" color="text.secondary">
                    Delivery:{' '}
                    {order.delivery_fee && Number.parseFloat(order.delivery_fee) > 0
                      ? formatMoney(order.delivery_fee)
                      : 'Free'}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Total: {formatMoney(order.total_amount)}
                  </Typography>
                </Stack>
              </Card>

              <Card sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Payments
                </Typography>
                {order.payments.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No payment attempts yet.
                  </Typography>
                ) : (
                  <Box sx={{ overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Status</TableCell>
                          <TableCell align="right">Amount</TableCell>
                          <TableCell>Razorpay order / payment</TableCell>
                          <TableCell>Paid at</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {order.payments.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell>
                              <Chip size="small" variant="outlined" label={p.status} color={paymentStatusColor(p.status)} />
                              {p.failure_reason ? (
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                  {p.failure_reason}
                                </Typography>
                              ) : null}
                              {p.refund_status ? (
                                <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                                  {refundStatusLabel(p.refund_status)}
                                  {p.refunded_at ? ` · ${formatDateTime(p.refunded_at)}` : ''}
                                </Typography>
                              ) : null}
                            </TableCell>
                            <TableCell align="right">{formatMoney(p.amount)}</TableCell>
                            <TableCell>
                              <Typography variant="body2">{p.razorpay_order_id}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {p.razorpay_payment_id ?? '—'}
                                {p.razorpay_refund_id ? ` · refund ${p.razorpay_refund_id}` : ''}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(p.paid_at)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                )}
              </Card>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3}>
              <Card sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Customer
                </Typography>
                <Stack spacing={1.5}>
                  <DetailField label="Name">
                    {order.customer ? (
                      <Link component={RouterLink} to={`/customers/${order.customer.id}`}>
                        {order.customer.name}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </DetailField>
                  {order.customer?.phone_number ? (
                    <DetailField label="Phone">
                      <Link href={`tel:${order.customer.phone_number}`}>{order.customer.phone_number}</Link>
                    </DetailField>
                  ) : null}
                  <DetailField label="Delivery address">
                    {addressLines(order.shipping_address).map((line) => (
                      <Box key={line} component="span" sx={{ display: 'block', fontWeight: 400 }}>
                        {line}
                      </Box>
                    ))}
                  </DetailField>
                </Stack>
              </Card>

              {/* keyed by partner so the picker resets after an assignment */}
              <OrderDeliveryCard key={order.shipment?.user_id ?? 'none'} order={order} />

              <Card sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Timeline
                </Typography>
                <Stack spacing={2}>
                  {[...order.status_history].reverse().map((h) => (
                    <Box key={h.id} sx={{ borderLeft: 2, borderColor: 'divider', pl: 1.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {orderStatusLabel(h.to_status)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {formatDateTime(h.created_at)} · {actorLabel(h, order.shipment?.user_id ?? null)}
                      </Typography>
                      {h.note ? (
                        <Typography variant="caption" sx={{ display: 'block' }}>
                          {h.note}
                        </Typography>
                      ) : null}
                    </Box>
                  ))}
                  {order.status_history.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Placed {formatDateTime(order.created_at)}
                    </Typography>
                  ) : null}
                </Stack>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      ) : (
        <Card sx={{ p: 8, textAlign: 'center' }}>
          <Typography color="text.secondary">{selectedOrder.error || 'Order not found'}</Typography>
        </Card>
      )}

      <Dialog open={confirmAction != null} onClose={() => setConfirmAction(null)} fullWidth maxWidth="xs">
        <DialogTitle>{confirmAction?.label}?</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {confirmAction?.confirmText}
          </DialogContentText>
          <TextField
            label="Reason (optional)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            fullWidth
            size="small"
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmAction(null)}>Keep order</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (confirmAction) runAction(confirmAction, cancelReason.trim() || undefined)
              setConfirmAction(null)
            }}
          >
            {confirmAction?.label}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
