import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'

interface DetailFieldProps {
  label: string
  children: ReactNode
}

/** Caption label over a value, used in order detail cards. */
export function DetailField({ label, children }: DetailFieldProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" component="div" sx={{ fontWeight: 600 }}>
        {children}
      </Typography>
    </Box>
  )
}
