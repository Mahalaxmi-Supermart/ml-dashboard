import AddOutlined from '@mui/icons-material/AddOutlined'
import RemoveCircleOutline from '@mui/icons-material/RemoveCircleOutlineOutlined'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Grid,
  InputAdornment,
  LinearProgress,
  Link,
  List,
  ListItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import {
  clearSearch,
  fetchEssentialsRequest,
  searchProductsRequest,
  toggleEssentialRequest,
} from '../../redux/reducers/dailyEssentialsSlice'
import type { EssentialProduct } from './dailyEssentialsTypes'

const MIN_SEARCH = 2

const placeholderImg =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" rx="8" fill="#e8ebe9"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#21622A" font-size="10" font-family="sans-serif">IMG</text></svg>`,
  )

function priceLabel(p: EssentialProduct): string {
  if (p.minPrice === null || p.maxPrice === null) return 'No variants'
  const fmt = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  return p.minPrice === p.maxPrice ? fmt(p.minPrice) : `${fmt(p.minPrice)} – ${fmt(p.maxPrice)}`
}

type ProductLineProps = {
  product: EssentialProduct
  position?: number
  busy: boolean
  action: 'add' | 'remove'
  onAction: () => void
}

function ProductLine({ product, position, busy, action, onAction }: ProductLineProps) {
  return (
    <ListItem
      divider
      sx={{ gap: 1.5, py: 1.25 }}
      secondaryAction={
        action === 'add' ? (
          <Button size="small" variant="outlined" startIcon={<AddOutlined />} disabled={busy} onClick={onAction}>
            {busy ? 'Adding…' : 'Add'}
          </Button>
        ) : (
          <Button
            size="small"
            color="error"
            startIcon={<RemoveCircleOutline />}
            disabled={busy}
            onClick={onAction}
          >
            {busy ? 'Removing…' : 'Remove'}
          </Button>
        )
      }
    >
      {position !== undefined ? (
        <Typography variant="body2" color="text.secondary" sx={{ width: 20, textAlign: 'right', fontFamily: 'monospace' }}>
          {position}
        </Typography>
      ) : null}
      <Box
        component="img"
        src={product.imageUrl ?? placeholderImg}
        alt=""
        sx={{ width: 48, height: 48, borderRadius: 2, objectFit: 'contain', bgcolor: 'grey.100', flexShrink: 0 }}
      />
      <Box sx={{ minWidth: 0, pr: 12 }}>
        <Link
          component={RouterLink}
          to={`/products/${product.id}/edit`}
          underline="hover"
          color="inherit"
          sx={{ fontWeight: 600, fontSize: '0.875rem' }}
        >
          {product.name}
        </Link>
        <Typography variant="caption" color="text.secondary" component="div">
          {[product.brand || null, priceLabel(product), `${product.variantCount} variant${product.variantCount === 1 ? '' : 's'}`]
            .filter(Boolean)
            .join(' · ')}
        </Typography>
        {!product.enabled ? (
          <Chip size="small" label="Disabled: hidden in the app" sx={{ mt: 0.5, height: 20, fontSize: '0.7rem' }} />
        ) : null}
      </Box>
    </ListItem>
  )
}

export function DailyEssentialsPage() {
  const dispatch = useAppDispatch()
  const { list, search, toggling, toggleError } = useAppSelector((s) => s.dailyEssentials)
  const [term, setTerm] = useState('')

  useEffect(() => {
    dispatch(fetchEssentialsRequest())
    return () => {
      dispatch(clearSearch())
    }
  }, [dispatch])

  useEffect(() => {
    const q = term.trim()
    if (q.length < MIN_SEARCH) {
      dispatch(clearSearch())
      return
    }
    const t = window.setTimeout(() => dispatch(searchProductsRequest(q)), 350)
    return () => window.clearTimeout(t)
  }, [term, dispatch])

  const searching = term.trim().length >= MIN_SEARCH
  const shownInApp = list.data.filter((p) => p.enabled).length

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
        Daily Essentials
      </Typography>
      <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'text.secondary', mb: 0.5 }}>
        <Link component={RouterLink} to="/products" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Typography color="text.primary">Daily Essentials</Typography>
      </Breadcrumbs>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 720 }}>
        Products listed here appear in the Daily Essentials section of the app's home screen, in this order. You
        can also switch a product in or out from its edit page.
      </Typography>

      <ErrorAlert error={toggleError} sx={{ mb: 2 }} />

      <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                In Daily Essentials
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {list.pending && list.data.length === 0
                  ? '…'
                  : `${list.data.length} product${list.data.length === 1 ? '' : 's'} · ${shownInApp} shown in the app`}
              </Typography>
            </Box>
            {list.pending ? <LinearProgress sx={{ height: 3 }} /> : null}
            <ErrorAlert error={list.error} sx={{ m: 2 }} />
            {list.pending && list.data.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress size={32} />
              </Box>
            ) : list.data.length === 0 ? (
              <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>
                Nothing here yet. Search for products on the right and add them. The app hides the section
                while it's empty.
              </Typography>
            ) : (
              <List disablePadding>
                {list.data.map((p, i) => (
                  <ProductLine
                    key={p.id}
                    product={p}
                    position={i + 1}
                    action="remove"
                    busy={toggling.includes(p.id)}
                    onAction={() => dispatch(toggleEssentialRequest({ product: p, on: false }))}
                  />
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
                Add products
              </Typography>
              <TextField
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search by name, brand or SKU"
                size="small"
                fullWidth
                autoFocus
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchOutlined fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>
            {search.pending ? <LinearProgress sx={{ height: 3 }} /> : null}
            <ErrorAlert error={search.error} sx={{ m: 2 }} />
            {!searching ? (
              <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>
                Type at least {MIN_SEARCH} letters to find products.
              </Typography>
            ) : search.data.length === 0 && !search.pending ? (
              <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>
                No products to add for “{term.trim()}”. Products already in the list aren't shown here.
              </Typography>
            ) : (
              <List disablePadding>
                {search.data.map((p) => (
                  <ProductLine
                    key={p.id}
                    product={p}
                    action="add"
                    busy={toggling.includes(p.id)}
                    onAction={() => dispatch(toggleEssentialRequest({ product: p, on: true }))}
                  />
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
