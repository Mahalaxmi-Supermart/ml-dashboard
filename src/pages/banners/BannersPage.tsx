import AddOutlined from '@mui/icons-material/AddOutlined'
import MoreVert from '@mui/icons-material/MoreVert'
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  LinearProgress,
  Link,
  Menu,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import {
  clearSaveBanner,
  deleteBannerRequest,
  fetchBannersRequest,
  saveBannerRequest,
} from '../../redux/reducers/bannersSlice'
import { fetchListRequest as fetchCategoriesRequest } from '../../redux/reducers/categoriesSlice'
import { bannerSchedule, type Banner, type BannerSchedule } from './bannersTypes'
import { BannerPreview } from './components/BannerPreview'

const scheduleChip: Record<BannerSchedule, { label: string; sx: object }> = {
  live: { label: 'Live', sx: { bgcolor: 'primary.light', color: '#fff', fontWeight: 600 } },
  scheduled: { label: 'Scheduled', sx: { bgcolor: 'info.light', color: '#fff', fontWeight: 600 } },
  ended: { label: 'Ended', sx: { bgcolor: 'grey.300', color: 'text.secondary' } },
  off: { label: 'Inactive', sx: { bgcolor: 'grey.200', color: 'text.secondary' } },
}

function formatDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? iso
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(d)
}

function scheduleText(b: Banner): string {
  if (b.starts_at && b.ends_at) return `${formatDate(b.starts_at)} → ${formatDate(b.ends_at)}`
  if (b.starts_at) return `From ${formatDate(b.starts_at)}`
  if (b.ends_at) return `Until ${formatDate(b.ends_at)}`
  return 'Always'
}

export function BannersPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { pending, data: rows, error } = useAppSelector((s) => s.banners.bannersList)
  const save = useAppSelector((s) => s.banners.saveBanner)
  const remove = useAppSelector((s) => s.banners.deleteBanner)
  const categories = useAppSelector((s) => s.categories.categoriesList.data)
  const [menu, setMenu] = useState<{ el: HTMLElement; banner: Banner } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Banner | null>(null)

  useEffect(() => {
    dispatch(clearSaveBanner())
    dispatch(fetchBannersRequest())
    dispatch(fetchCategoriesRequest())
  }, [dispatch])

  // The dialog closes once its banner has been deleted.
  const deleting = confirmDelete && remove.data !== confirmDelete.id ? confirmDelete : null

  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories])
  const sorted = useMemo(
    () => [...rows].sort((a, b) => a.display_order - b.display_order || b.id - a.id),
    [rows],
  )
  const liveCount = sorted.filter((b) => bannerSchedule(b) === 'live').length

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
            Promo Banners
          </Typography>
          <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'text.secondary', mb: 0.5 }}>
            <Link component={RouterLink} to="/products" underline="hover" color="inherit">
              Dashboard
            </Link>
            <Typography color="text.primary">Banners</Typography>
          </Breadcrumbs>
          <Typography variant="body2" color="text.secondary">
            {pending && rows.length === 0
              ? '…'
              : `${liveCount} live in the app · ${rows.length} total`}
          </Typography>
        </Box>
        <Button component={RouterLink} to="/banners/new" variant="contained" startIcon={<AddOutlined />} sx={{ px: 2.5 }}>
          Add banner
        </Button>
      </Box>

      <ErrorAlert error={error ?? save.error ?? remove.error} sx={{ mb: 2 }} />

      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        {pending || save.pending ? <LinearProgress color="primary" sx={{ height: 3 }} /> : null}
        <TableContainer>
          <Table sx={{ minWidth: 820 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell>Banner</TableCell>
                <TableCell>Opens</TableCell>
                <TableCell>Order</TableCell>
                <TableCell>Schedule</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pending && rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={36} />
                  </TableCell>
                </TableRow>
              ) : sorted.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                      No banners yet. The app hides the banner area until you add one.
                    </Typography>
                    <Button component={RouterLink} to="/banners/new" variant="outlined" startIcon={<AddOutlined />}>
                      Add banner
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                sorted.map((b) => {
                  const chip = scheduleChip[bannerSchedule(b)]
                  return (
                    <TableRow key={b.id} hover>
                      <TableCell>
                        <BannerPreview
                          title={b.title}
                          subtitle={b.subtitle}
                          buttonText={b.button_text}
                          imageUrl={b.image_url}
                          backgroundColor={b.background_color}
                          width={240}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {b.category_id ? categoryName.get(b.category_id) ?? `Category #${b.category_id}` : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {b.display_order}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{scheduleText(b)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={chip.label} sx={chip.sx} />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton aria-label="row actions" size="small" onClick={(e) => setMenu({ el: e.currentTarget, banner: b })}>
                          <MoreVert fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Menu
        anchorEl={menu?.el}
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem
          onClick={() => {
            if (menu) navigate(`/banners/${menu.banner.id}/edit`)
            setMenu(null)
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menu) {
              dispatch(saveBannerRequest({ id: menu.banner.id, body: { status: menu.banner.status === 1 ? 2 : 1 } }))
            }
            setMenu(null)
          }}
        >
          {menu?.banner.status === 1 ? 'Deactivate' : 'Activate'}
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menu) setConfirmDelete(menu.banner)
            setMenu(null)
          }}
          sx={{ color: 'error.main' }}
        >
          Delete
        </MenuItem>
      </Menu>

      <Dialog open={Boolean(deleting)} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>Delete this banner?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            “{deleting?.title}” is removed from the app straight away. To hide it for now, deactivate it
            instead.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)} color="inherit">
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={remove.pending}
            onClick={() => deleting && dispatch(deleteBannerRequest(deleting.id))}
          >
            {remove.pending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
