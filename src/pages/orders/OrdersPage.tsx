import SearchOutlined from '@mui/icons-material/SearchOutlined'
import {
  Box,
  Breadcrumbs,
  Chip,
  InputAdornment,
  LinearProgress,
  Link,
  MenuItem,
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
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import { fetchCountRequest, fetchListRequest } from '../../redux/reducers/ordersSlice'
import {
  formatDateTime,
  formatMoney,
  orderStatusChipProps,
  shipmentStatusChipProps,
} from './orderFormatters'
import { ORDER_STATUS_FILTERS, type Order } from './ordersTypes'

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

export function OrdersPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pending, data: rows, error } = useAppSelector((s) => s.orders.ordersList)
  const count = useAppSelector((s) => s.orders.ordersCount.data)
  const [statusFilter, setStatusFilter] = useState(ORDER_STATUS_FILTERS[1].value)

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
      status: statusFilter || null,
    }
  }, [page, rowsPerPage, debouncedSearch, statusFilter])

  const searchApplied = Boolean(listQuery.search)

  useEffect(() => {
    dispatch(fetchListRequest(listQuery))
    dispatch(fetchCountRequest(listQuery))
  }, [dispatch, listQuery])

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(Number.parseInt(event.target.value, 10))
    setPage(0)
  }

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
        <Box
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'flex-start',
          }}
        >
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(0)
            }}
            sx={{ minWidth: 200 }}
          >
            {ORDER_STATUS_FILTERS.map((f) => (
              <MenuItem key={f.label} value={f.value}>
                {f.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value)
              setPage(0)
            }}
            placeholder="Search by order number…"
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
            sx={{ maxWidth: 420, flex: 1 }}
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
                <TableCell>Delivery</TableCell>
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
                      {searchApplied || statusFilter
                        ? 'No orders match these filters.'
                        : 'No orders yet.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((order) => {
                  const os = orderStatusChipProps(order.status)
                  const shipChip = shipmentStatusChipProps(order.shipment?.status ?? null)
                  return (
                    <TableRow
                      key={order.id}
                      hover
                      onClick={() => navigate(`/orders/${order.id}`)}
                      sx={{ cursor: 'pointer' }}
                    >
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
                            <Typography variant="body2" sx={{ display: 'block' }}>
                              {order.shipment.user_name ?? '—'}
                            </Typography>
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
