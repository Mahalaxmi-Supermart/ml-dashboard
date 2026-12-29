import { Box, Typography } from '@mui/material'

type BannerPreviewProps = {
  title: string
  subtitle?: string | null
  buttonText?: string | null
  imageUrl?: string | null
  backgroundColor: string
  /** Rendered width in px; the app's banner is ~358 x 132 on a 390 px wide phone. */
  width?: number
}

/** Approximates how the app draws the banner on the home screen. */
export function BannerPreview({
  title,
  subtitle,
  buttonText,
  imageUrl,
  backgroundColor,
  width = 358,
}: BannerPreviewProps) {
  const scale = width / 358
  return (
    <Box
      sx={{
        width,
        height: 132 * scale,
        borderRadius: `${16 * scale}px`,
        overflow: 'hidden',
        position: 'relative',
        background: `linear-gradient(135deg, ${backgroundColor} 0%, ${backgroundColor}CC 100%)`,
        color: '#fff',
        flexShrink: 0,
      }}
    >
      {imageUrl ? (
        <Box
          component="img"
          src={imageUrl}
          alt=""
          sx={{
            position: 'absolute',
            right: 8 * scale,
            bottom: 0,
            height: '100%',
            width: '45%',
            objectFit: 'contain',
            objectPosition: 'right bottom',
          }}
        />
      ) : null}
      <Box sx={{ position: 'relative', p: `${16 * scale}px`, width: imageUrl ? '58%' : '100%' }}>
        <Typography
          sx={{ fontWeight: 700, fontSize: 18 * scale, lineHeight: 1.25, wordBreak: 'break-word' }}
        >
          {title || 'Banner title'}
        </Typography>
        {subtitle ? (
          <Typography sx={{ fontSize: 12 * scale, opacity: 0.85, mt: 0.5 * scale }}>{subtitle}</Typography>
        ) : null}
        {buttonText ? (
          <Box
            sx={{
              display: 'inline-block',
              mt: 1.25 * scale,
              px: `${14 * scale}px`,
              py: `${5 * scale}px`,
              borderRadius: 999,
              bgcolor: '#fff',
              color: backgroundColor,
              fontWeight: 600,
              fontSize: 12 * scale,
            }}
          >
            {buttonText}
          </Box>
        ) : null}
      </Box>
    </Box>
  )
}
