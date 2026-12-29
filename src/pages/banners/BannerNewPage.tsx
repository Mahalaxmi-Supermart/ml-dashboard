import { Box, Breadcrumbs, Link, Typography } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks'
import { clearSaveBanner, saveBannerRequest } from '../../redux/reducers/bannersSlice'
import { fetchListRequest as fetchCategoriesRequest } from '../../redux/reducers/categoriesSlice'
import { bannerFormValuesToPayload, emptyBannerFormValues, type BannerFormValues } from './bannersTypes'
import { BannerUpsertForm } from './components/BannerUpsertForm'

export function BannerNewPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const save = useAppSelector((s) => s.banners.saveBanner)
  const categories = useAppSelector((s) => s.categories.categoriesList.data)
  const form = useForm<BannerFormValues>({ defaultValues: emptyBannerFormValues })

  useEffect(() => {
    dispatch(clearSaveBanner())
    dispatch(fetchCategoriesRequest())
  }, [dispatch])

  useEffect(() => {
    if (save.data && !save.pending) {
      dispatch(clearSaveBanner())
      navigate('/banners', { replace: true })
    }
  }, [save.data, save.pending, navigate, dispatch])

  const onValid = (values: BannerFormValues) => {
    dispatch(saveBannerRequest({ body: bannerFormValuesToPayload(values) }))
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
        Add banner
      </Typography>
      <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'text.secondary', mb: 3 }}>
        <Link component={RouterLink} to="/products" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Link component={RouterLink} to="/banners" underline="hover" color="inherit">
          Banners
        </Link>
        <Typography color="text.primary">New</Typography>
      </Breadcrumbs>

      <BannerUpsertForm
        form={form}
        categories={categories}
        onSubmit={form.handleSubmit(onValid)}
        pending={save.pending}
        error={save.error}
        submitLabel="Create banner"
        pendingLabel="Creating…"
      />
    </Box>
  )
}
