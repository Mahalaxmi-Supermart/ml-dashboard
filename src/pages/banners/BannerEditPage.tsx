import { Box, Breadcrumbs, Button, Link, Typography } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { ErrorAlert } from '../../components/common/ErrorAlert'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import {
  clearSaveBanner,
  clearSelectedBanner,
  fetchBannerRequest,
  saveBannerRequest,
} from '../../redux/reducers/bannersSlice'
import { fetchListRequest as fetchCategoriesRequest } from '../../redux/reducers/categoriesSlice'
import {
  bannerFormValuesToPayload,
  bannerToFormValues,
  emptyBannerFormValues,
  type BannerFormValues,
} from './bannersTypes'
import { BannerUpsertForm } from './components/BannerUpsertForm'

export function BannerEditPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { id: idParam } = useParams<{ id: string }>()
  const id = Number(idParam)
  const invalidId = !Number.isFinite(id) || id < 1

  const selected = useAppSelector((s) => s.banners.selectedBanner)
  const save = useAppSelector((s) => s.banners.saveBanner)
  const categories = useAppSelector((s) => s.categories.categoriesList.data)
  const form = useForm<BannerFormValues>({ defaultValues: emptyBannerFormValues })
  const { reset } = form

  useEffect(() => {
    if (invalidId) return
    dispatch(clearSaveBanner())
    dispatch(fetchBannerRequest(id))
    dispatch(fetchCategoriesRequest())
    return () => {
      dispatch(clearSelectedBanner())
      dispatch(clearSaveBanner())
    }
  }, [dispatch, id, invalidId])

  useEffect(() => {
    if (selected.data) reset(bannerToFormValues(selected.data))
  }, [selected.data, reset])

  useEffect(() => {
    if (save.data && !save.pending) {
      dispatch(clearSaveBanner())
      navigate('/banners', { replace: true })
    }
  }, [save.data, save.pending, navigate, dispatch])

  const onValid = (values: BannerFormValues) => {
    dispatch(saveBannerRequest({ id, body: bannerFormValuesToPayload(values) }))
  }

  if (invalidId) {
    return (
      <Box>
        <Typography color="error">Invalid banner ID.</Typography>
        <Button component={RouterLink} to="/banners" variant="outlined" sx={{ mt: 2 }}>
          Back to list
        </Button>
      </Box>
    )
  }

  const loading = selected.pending && !selected.data

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
        Edit banner
      </Typography>
      <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'text.secondary', mb: 3 }}>
        <Link component={RouterLink} to="/products" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Link component={RouterLink} to="/banners" underline="hover" color="inherit">
          Banners
        </Link>
        <Typography color="text.primary">{idParam}</Typography>
      </Breadcrumbs>

      <ErrorAlert error={selected.error} sx={{ mb: 2 }} />
      {selected.error && !selected.pending ? (
        <Button variant="outlined" onClick={() => dispatch(fetchBannerRequest(id))} sx={{ mb: 2 }}>
          Retry
        </Button>
      ) : null}

      {selected.data || loading ? (
        <BannerUpsertForm
          form={form}
          categories={categories}
          loading={loading}
          onSubmit={form.handleSubmit(onValid)}
          pending={save.pending}
          error={save.error}
          submitLabel="Save changes"
          pendingLabel="Saving…"
        />
      ) : null}
    </Box>
  )
}
