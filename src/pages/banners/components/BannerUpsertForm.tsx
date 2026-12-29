import ViewCarouselOutlined from '@mui/icons-material/ViewCarouselOutlined'
import {
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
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
import { apiErrorMessage } from '../../../redux/services/bannersService'
import { uploadBannerImage } from '../../../redux/services/mediasService'
import type { Category } from '../../categories/categoriesTypes'
import type { BannerFormValues } from '../bannersTypes'
import { BannerPreview } from './BannerPreview'

const FORM_ID = 'banner-upsert-form'
const HEX = /^#[0-9A-Fa-f]{6}$/
const helper = { formHelperText: { sx: { minHeight: '1.25rem', m: 0 } } }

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
  const { control, watch, setValue, getValues } = form
  const values = watch()
  const fileInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const onPickImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setUploadError(null)
    try {
      setValue('image_url', await uploadBannerImage(file), { shouldDirty: true })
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

  const color = HEX.test(values.background_color) ? values.background_color : '#1E3C72'

  return (
    <Box>
      <Grid container spacing={{ xs: 3, md: 4 }} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 4 }} sx={{ maxWidth: { md: 400 }, flexShrink: 0 }}>
          <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1.5 }}>
            Preview
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.65 }}>
            How the banner looks on the app's home screen. Banners slide one after another in display
            order; tapping one opens the linked category.
          </Typography>
          <BannerPreview
            title={values.title}
            subtitle={values.subtitle}
            buttonText={values.button_text}
            imageUrl={values.image_url}
            backgroundColor={color}
          />
          <ViewCarouselOutlined sx={{ fontSize: 44, color: 'action.disabled', opacity: 0.45, mt: 2 }} aria-hidden />
        </Grid>

        <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0, flex: 1 }}>
          <Paper
            elevation={0}
            sx={{ p: { xs: 2.5, sm: 3.5 }, border: 1, borderColor: 'divider', borderRadius: 3 }}
          >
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
                        name="title"
                        control={control}
                        rules={{
                          required: 'Title is required',
                          maxLength: { value: 255, message: 'At most 255 characters' },
                        }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label="Title"
                            required
                            autoFocus
                            placeholder="Get Your Cravings Satisfied"
                            error={Boolean(fieldState.error)}
                            helperText={fieldState.error?.message ?? ' '}
                            slotProps={helper}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 8 }}>
                      <Controller
                        name="subtitle"
                        control={control}
                        rules={{ maxLength: { value: 255, message: 'At most 255 characters' } }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label="Subtitle"
                            placeholder="Up to 30% off on snacks"
                            error={Boolean(fieldState.error)}
                            helperText={fieldState.error?.message ?? 'Optional'}
                            slotProps={helper}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="button_text"
                        control={control}
                        rules={{ maxLength: { value: 50, message: 'At most 50 characters' } }}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label="Button text"
                            error={Boolean(fieldState.error)}
                            helperText={fieldState.error?.message ?? 'Leave empty for no button'}
                            slotProps={helper}
                          />
                        )}
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Image
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                        {values.image_url ? (
                          <Box
                            component="img"
                            src={values.image_url}
                            alt=""
                            sx={{ width: 72, height: 72, objectFit: 'contain', borderRadius: 2, bgcolor: 'grey.100' }}
                          />
                        ) : null}
                        <Button
                          variant="outlined"
                          onClick={() => fileInput.current?.click()}
                          disabled={uploading}
                          startIcon={uploading ? <CircularProgress size={16} /> : undefined}
                        >
                          {uploading ? 'Uploading…' : values.image_url ? 'Replace image' : 'Upload image'}
                        </Button>
                        {values.image_url && !uploading ? (
                          <Button
                            color="inherit"
                            onClick={() => setValue('image_url', '', { shouldDirty: true })}
                          >
                            Remove
                          </Button>
                        ) : null}
                        <input
                          ref={fileInput}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          hidden
                          onChange={onPickImage}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        PNG with a transparent background works best; it sits on the right of the banner.
                      </Typography>
                      <ErrorAlert error={uploadError} sx={{ mt: 1 }} />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="background_color"
                        control={control}
                        rules={{ validate: (v) => (HEX.test(v) ? true : 'Use a colour like #1E3C72') }}
                        render={({ field, fieldState }) => (
                          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                            <Box
                              component="input"
                              type="color"
                              value={color}
                              onChange={(e: ChangeEvent<HTMLInputElement>) => field.onChange(e.target.value.toUpperCase())}
                              aria-label="Pick background colour"
                              sx={{ width: 56, height: 56, p: 0, border: 0, bgcolor: 'transparent', cursor: 'pointer' }}
                            />
                            <TextField
                              {...field}
                              fullWidth
                              label="Background colour"
                              error={Boolean(fieldState.error)}
                              helperText={fieldState.error?.message ?? ' '}
                              slotProps={helper}
                            />
                          </Box>
                        )}
                      />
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
                              <em>Nothing (banner only)</em>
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

                    <Grid size={{ xs: 12, sm: 4 }}>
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
                    <Grid size={{ xs: 12, sm: 4 }}>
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
                    <Grid size={{ xs: 12, sm: 4 }}>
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
