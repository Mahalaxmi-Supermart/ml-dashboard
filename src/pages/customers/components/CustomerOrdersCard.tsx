import {
  Box,
  Card,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErrorAlert } from '../../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../../hooks/reduxHooks'
import { clearCustomerOrders, fetchOrdersRequest } from '../../../redux/reducers/customersSlice'
import {
  formatDateTime,
  formatMoney,
  lineItemsSummary,
  orderStatusChipProps,
} from '../../orders/orderFormatters'
import { CUSTOMER_ORDERS_PAGE_SIZE } from '../customersTypes'

interface CustomerOrdersCardProps {
  customerId: number
}

/** The customer's orders, newest first. Rows open the order detail page. */
export function CustomerOrdersCard({ customerId }: CustomerOrdersCardProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { data: orders, pending, error } = useAppSelector((s) => s.customers.customerOrders)
  const count = useAppSelector((s) => s.customers.customerOrdersCount.data)
  const [page, setPage] = useState(0)

  useEffect(() => {
    dispatch(fetchOrdersRequest({ customerId, page: page + 1 }))
  }, [customerId, page, dispatch])

  useEffect(() => {
    return () => {
      dispatch(clearCustomerOrders())
    }
  }, [dispatch])

  return (
    <Card sx={{ p: 3, borderRadius: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Orders
        </Typography>
        {count > 0 ? (
          <Typography variant="body2" color="text.secondary">
            {count} total
          </Typography>
        ) : null}
      </Box>

      <ErrorAlert error={error} sx={{ mb: 2 }} />

      {pending && orders.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : orders.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No orders yet.
        </Typography>
      ) : (
        <>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Placed</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => {
                  const status = orderStatusChipProps(order.status)
                  return (
                    <TableRow
                      key={order.id}
                      hover
                      onClick={() => navigate(`/orders/${order.id}`)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                        {order.order_number}
                      </TableCell>
                      <TableCell>
                        <Chip size="small" variant="outlined" label={status.label} color={status.color} />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          noWrap
                          title={lineItemsSummary(order)}
                        >
                          {lineItemsSummary(order)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {formatMoney(order.total_amount)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(order.created_at)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Box>
          {count > CUSTOMER_ORDERS_PAGE_SIZE ? (
            <TablePagination
              component="div"
              rowsPerPageOptions={[CUSTOMER_ORDERS_PAGE_SIZE]}
              count={count}
              rowsPerPage={CUSTOMER_ORDERS_PAGE_SIZE}
              page={page}
              onPageChange={(_e, next) => setPage(next)}
              disabled={pending}
            />
          ) : null}
        </>
      )}
    </Card>
  )
}
