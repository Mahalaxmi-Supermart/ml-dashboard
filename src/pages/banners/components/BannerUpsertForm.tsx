import ViewCarouselOutlined from '@mui/icons-material/ViewCarouselOutlined'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  FormHelperText,
  Grid,
  MenuItem,
  Paper,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import axios from 'axios'
import { useRef, useState, type ChangeEvent, type FormEventHandler } from 'react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { Link as RouterLink } from 'react-router-dom'
import { ErrorAlert } from '../../../components/common/ErrorAlert'
import { uploadBannerImage } from '../../../redux/services/mediasService'
import { apiErrorMessage } from '../../../utils/apiErrorMessage'
import type { Category } from '../../categories/categoriesTypes'
import { BANNER_ASPECT, BANNER_SIZE_HINT, type BannerFormValues } from '../bannersTypes'
import { BannerPreview } from './BannerPreview'

const FORM_ID = 'banner-upsert-form'
const helper = { formHelperText: { sx: { minHeight: '1.25rem', m: 0 } } }

/** Shape of an image, for warning when it will be cropped noticeably in the app. */
function readAspect(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img.naturalHeight ? img.naturalWidth / img.naturalHeight : null)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

type BannerUpsertFormProps = {
  form: UseFormReturn<BannerFormValues>
  categories: Category[]
  loading?: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
  pending: boolean
  error: string | null
  submitLabel: string
  pendingLabel: string
}

export function BannerUpsertForm({
  form,
  categories,
  loading = false,
  onSubmit,
  pending,
  error,
  submitLabel,
  pendingLabel,
}: BannerUpsertFormProps) {
  const { control, watch, setValue, getValues, formState } = form
  const imageUrl = watch('image_url')
  const fileInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [aspect, setAspect] = useState<{ url: string; value: number | null } | null>(null)

  const onPickImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setUploadError(null)
    try {
      const url = await uploadBannerImage(file)
      setValue('image_url', url, { shouldDirty: true, shouldValidate: true })
      setAspect({ url, value: await readAspect(url) })
    } catch (err: unknown) {
      // No response at all means the browser blocked the upload to Spaces.
      const blocked = axios.isAxiosError(err) && !err.response
      setUploadError(
        blocked
          ? "Image upload failed: the storage bucket didn't accept the upload from this site (check its CORS settings)."
          : `Image upload failed: ${apiErrorMessage(err)}`,
      )
    } finally {
      setUploading(false)
    }
  }

  // Only judged for images uploaded in this session; saved banners were already accepted.
  const shapeOff =
    aspect && aspect.url === imageUrl && aspect.value !== null && Math.abs(aspect.value / BANNER_ASPECT - 1) > 0.15

  return (
    <Box>
      <Grid container spacing={{ xs: 3, md: 4 }} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 4 }} sx={{ maxWidth: { md: 400 }, flexShrink: 0 }}>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
            Banner image
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
            The whole banner is this one image: put any text, prices or buttons in the artwork
            itself. Customers can tap anywhere on it to open the linked category.
          </Typography>
          <ViewCarouselOutlined sx={{ fontSize: 44, color: 'action.disabled', opacity: 0.45, mt: 2 }} aria-hidden />
        </Grid>

        <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0, flex: 1 }}>
          <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3.5 }, border: 1, borderColor: 'divider', borderRadius: 3 }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 280 }}>
                <CircularProgress color="primary" size={40} />
              </Box>
            ) : (
              <>
                <ErrorAlert error={error} sx={{ mb: 2 }} />
                <Box component="form" id={FORM_ID} onSubmit={onSubmit} noValidate>
                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12 }}>
                      <Controller
                        name="image_url"
                        control={control}
                        rules={{ required: 'Upload the banner image' }}
                        render={() => <></>}
                      />
                      <BannerPreview imageUrl={imageUrl} width={420} />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.5, flexWrap: 'wrap' }}>
                        <Button
                          variant={imageUrl ? 'outlined' : 'contained'}
                          onClick={() => fileInput.current?.click()}
                          disabled={uploading}
                          startIcon={uploading ? <CircularProgress size={16} /> : undefined}
                        >
                          {uploading ? 'Uploading…' : imageUrl ? 'Replace image' : 'Upload image'}
                        </Button>
                        <Typography variant="caption" color="text.secondary">
                          Best at {BANNER_SIZE_HINT} (about 2.7 : 1). PNG, JPEG or WebP, up to 5 MB.
                        </Typography>
                        <input
                          ref={fileInput}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          hidden
                          onChange={onPickImage}
                        />
                      </Box>
                      {formState.errors.image_url && !imageUrl ? (
                        <FormHelperText error>{formState.errors.image_url.message}</FormHelperText>
                      ) : null}
                      {shapeOff ? (
                        <Alert severity="warning" sx={{ mt: 1.5 }}>
                          This image's shape differs from the banner's, so the app crops its edges as shown above.
                          For a perfect fit use {BANNER_SIZE_HINT}.
                        </Alert>
                      ) : null}
                      <ErrorAlert error={uploadError} sx={{ mt: 1.5 }} />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="category_id"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            select
                            fullWidth
                            label="Opens category"
                            helperText="Where tapping the banner goes"
                            slotProps={helper}
                          >
                            <MenuItem value="">
                              <em>Nothing (not tappable)</em>
                            </MenuItem>
                            {categories.map((c) => (
                              <MenuItem key={c.id} value={String(c.id)}>
                                {c.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="display_order"
                        control={control}
                        rules={{
                          validate: (v) => {
                            const n = Number.parseInt(v, 10)
                            return !Number.isNaN(n) && n >= 0 ? true : 'Zero or a positive whole number'
                          },
                        }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            type="number"
                            label="Display order"
                            error={Boolean(fieldState.error)}
                            helperText={fieldState.error?.message ?? 'Lower shows first'}
                            slotProps={{ ...helper, htmlInput: { min: 0, step: 1 } }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="starts_at"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            type="datetime-local"
                            label="Show from"
                            helperText="Empty: right away"
                            slotProps={{ ...helper, inputLabel: { shrink: true } }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="ends_at"
                        control={control}
                        rules={{
                          validate: (v) => {
                            const start = getValues('starts_at')
                            return !v || !start || new Date(v) > new Date(start)
                              ? true
                              : 'Must be after "Show from"'
                          },
                        }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            type="datetime-local"
                            label="Show until"
                            error={Boolean(fieldState.error)}
                            helperText={fieldState.error?.message ?? 'Empty: no end'}
                            slotProps={{ ...helper, inputLabel: { shrink: true } }}
                          />
                        )}
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Controller
                        name="active"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                            label={field.value ? 'Active: shown in the app' : 'Inactive: hidden from the app'}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>

      {!loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, flexWrap: 'wrap', mt: 3 }}>
          <Button
            component={RouterLink}
            to="/banners"
            variant="text"
            color="inherit"
            sx={{
              px: 2,
              py: 1,
              color: 'text.secondary',
              bgcolor: 'grey.200',
              borderRadius: 2,
              '&:hover': { bgcolor: 'grey.300' },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="contained"
            color="primary"
            disabled={pending || uploading}
            sx={{ px: 3, py: 1, borderRadius: 2, boxShadow: 'none' }}
          >
            {pending ? pendingLabel : submitLabel}
          </Button>
        </Box>
      ) : null}
    </Box>
  )
}
