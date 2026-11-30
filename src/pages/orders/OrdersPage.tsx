import SearchOutlined from '@mui/icons-material/SearchOutlined'
import {
  Box,
  Breadcrumbs,
  Chip,
  InputAdornment,
  LinearProgress,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import type { ChangeEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import { fetchListRequest } from '../../redux/reducers/ordersSlice'
import type { Order, OrderStatus, ShipmentStatus } from './ordersTypes'

function formatMoney(amount: string | null): string {
  if (amount == null || amount === '') return '—'
  const n = Number.parseFloat(amount)
  if (Number.isNaN(n)) return amount
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(n)
}

function formatDateTime(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

function orderStatusChipProps(
  status: OrderStatus,
): { label: string; color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } {
  const label = status.replace(/_/g, ' ')
  switch (status) {
    case 'PENDING':
      return { label, color: 'warning' }
    case 'CONFIRMED':
      return { label, color: 'info' }
    case 'SHIPPED':
      return { label, color: 'primary' }
    case 'DELIVERED':
      return { label, color: 'success' }
    case 'CANCELLED':
    case 'RETURNED':
    case 'REFUNDED':
      return { label, color: 'error' }
    default:
      return { label, color: 'default' }
  }
}

function shipmentStatusChipProps(
  status: ShipmentStatus | null,
): { label: string; color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' } | null {
  if (status == null) return null
  const label = status.replace(/_/g, ' ')
  switch (status) {
    case 'ASSIGNED':
      return { label, color: 'info' }
    case 'IN_PROGRESS':
      return { label, color: 'primary' }
    case 'DELIVERED':
      return { label, color: 'success' }
    case 'CANCELLED':
      return { label, color: 'error' }
    default:
      return { label, color: 'default' }
  }
}

function shipToSummary(order: Order): string {
  const a = order.shipping_address
  if (!a) return '—'
  const name = a.poc_name?.trim() || '—'
  const city = a.city?.trim()
  const state = a.state?.trim()
  const loc = [city, state].filter(Boolean).join(', ')
  return loc ? `${name} · ${loc}` : name
}

function lineItemsSummary(order: Order): string {
  const lines = order.product_variants
  if (!lines.length) return '—'
  const parts = lines.map((v) => {
    const label = (v.display_name?.trim() || v.name || 'Item').trim()
    return `${label} × ${v.quantity}`
  })
  return parts.join('; ')
}

/** Total row count for MUI pagination when the API does not return a total. */
function paginationCount(page: number, rowsPerPage: number, rowCount: number): number {
  if (rowCount === 0) return 0
  if (rowCount < rowsPerPage) return page * rowsPerPage + rowCount
  return (page + 1) * rowsPerPage + 1
}

export function OrdersPage() {
  const dispatch = useAppDispatch()
  const { pending, data: rows, error } = useAppSelector((s) => s.orders.ordersList)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 400)
    return () => window.clearTimeout(t)
  }, [searchInput])

  const listQuery = useMemo(() => {
    const search =
      debouncedSearch.length === 0
        ? null
        : debouncedSearch.length >= 3
          ? debouncedSearch
          : null
    return {
      page_no: page + 1,
      page_size: rowsPerPage,
      sort_by: 'created_at',
      sort_order: 'desc' as const,
      search,
    }
  }, [page, rowsPerPage, debouncedSearch])

  const searchApplied = Boolean(listQuery.search)

  useEffect(() => {
    dispatch(fetchListRequest(listQuery))
  }, [dispatch, listQuery])

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10))
    setPage(0)
  }

  const count = paginationCount(page, rowsPerPage, rows.length)

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
          Orders
        </Typography>
        <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'text.secondary' }}>
          <Link component={RouterLink} to="/orders" underline="hover" color="inherit">
            Dashboard
          </Link>
          <Typography color="text.primary">Orders</Typography>
        </Breadcrumbs>
      </Box>

      <ErrorAlert error={error} sx={{ mb: 2 }} />
      {error && !pending ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Could not load orders. Check your connection and try again from the orders menu.
        </Typography>
      ) : null}

      <Paper
        elevation={0}
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <TextField
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value)
              setPage(0)
            }}
            placeholder="Search…"
            size="small"
            fullWidth
            helperText={
              searchInput.length > 0 && searchInput.length < 3
                ? 'Enter at least 3 characters to search the server.'
                : ' '
            }
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
              formHelperText: { sx: { minHeight: '1.25rem' } },
            }}
            sx={{ maxWidth: 420 }}
          />
        </Box>

        {pending ? <LinearProgress color="primary" sx={{ height: 3 }} /> : null}

        <TableContainer
          sx={{
            opacity: pending ? 0.55 : 1,
            transition: 'opacity 0.2s ease',
            pointerEvents: pending ? 'none' : 'auto',
          }}
        >
          <Table size="medium" sx={{ minWidth: 960 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell>Order</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Ship to</TableCell>
                <TableCell>Items</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>Shipment</TableCell>
                <TableCell>Created</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pending && rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">Loading orders…</Typography>
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">
                      {searchApplied ? 'No results for this search.' : 'No orders yet.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((order) => {
                  const os = orderStatusChipProps(order.status)
                  const shipChip = shipmentStatusChipProps(order.shipment?.status ?? null)
                  return (
                    <TableRow key={order.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {order.order_number}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          #{order.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={os.label} color={os.color} variant="outlined" />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Typography variant="body2" noWrap title={shipToSummary(order)}>
                          {shipToSummary(order)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 280 }}>
                        <Typography variant="body2" color="text.secondary" noWrap title={lineItemsSummary(order)}>
                          {lineItemsSummary(order)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {formatMoney(order.total_amount)}
                        </Typography>
                        {order.discount_amount != null && order.discount_amount !== '' ? (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Discount {formatMoney(order.discount_amount)}
                          </Typography>
                        ) : null}
                      </TableCell>
                      <TableCell sx={{ minWidth: 160 }}>
                        {order.shipment ? (
                          <Box>
                            {shipChip ? (
                              <Chip
                                size="small"
                                label={shipChip.label}
                                color={shipChip.color}
                                variant="outlined"
                                sx={{ mb: 0.5 }}
                              />
                            ) : null}
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              {order.shipment.tracking_number ?? '—'}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            —
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2">{formatDateTime(order.created_at)}</Typography>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          rowsPerPageOptions={[10, 25, 50, 100]}
          count={count}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          disabled={pending}
        />
      </Paper>
    </Box>
  )
}
