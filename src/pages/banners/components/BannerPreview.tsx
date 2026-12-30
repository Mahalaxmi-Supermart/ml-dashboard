import ImageOutlined from '@mui/icons-material/ImageOutlined'
import { Box, Typography } from '@mui/material'
import { BANNER_ASPECT } from '../bannersTypes'

type BannerPreviewProps = {
  imageUrl?: string | null
  /** Rendered width in px; the app's banner is 358 px wide on a 390 px phone. */
  width?: number
}

/** The banner as the app draws it: the image filling a rounded card, cropped to fit. */
export function BannerPreview({ imageUrl, width = 358 }: BannerPreviewProps) {
  return (
    <Box
      sx={{
        width,
        aspectRatio: String(BANNER_ASPECT),
        borderRadius: `${(16 * width) / 358}px`,
        overflow: 'hidden',
        bgcolor: 'grey.100',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {imageUrl ? (
        <Box component="img" src={imageUrl} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <Box sx={{ textAlign: 'center', color: 'text.disabled' }}>
          <ImageOutlined />
          <Typography variant="caption" component="div">
            No image yet
          </Typography>
        </Box>
      )}
    </Box>
  )
}
