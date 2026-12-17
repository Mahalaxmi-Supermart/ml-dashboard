import Close from '@mui/icons-material/Close'
import { Alert, Button, IconButton, Snackbar } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../hooks/reduxHooks'
import { formatMoney } from '../../pages/orders/orderFormatters'

/** Two short rising tones, no audio file needed. Browsers allow it once the page has been clicked. */
function chime() {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const tone = (frequency: number, at: number) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.35)
      osc.connect(gain).connect(ctx.destination)
      osc.start(at)
      osc.stop(at + 0.4)
    }
    const now = ctx.currentTime
    tone(880, now)
    tone(1175, now + 0.18)
    window.setTimeout(() => void ctx.close(), 1000)
  } catch {
    // The sound is a nicety; the badge and snackbar still show.
  }
}

/** Sound and a snackbar each time the poll finds newly confirmed orders. */
export function NewOrderAlert() {
  const navigate = useNavigate()
  const tick = useAppSelector((s) => s.orders.newOrdersTick)
  const order = useAppSelector((s) => s.orders.lastNewOrder)
  const unseen = useAppSelector((s) => s.orders.newOrderIds.length)
  const [open, setOpen] = useState(false)
  const handledTick = useRef(tick)

  useEffect(() => {
    if (tick === handledTick.current) return
    handledTick.current = tick
    chime()
    setOpen(true)
  }, [tick])

  if (!order) return null
  const others = unseen - 1

  return (
    <Snackbar
      open={open}
      autoHideDuration={8000}
      onClose={(_e, reason) => {
        if (reason !== 'clickaway') setOpen(false)
      }}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <Alert
        severity="success"
        variant="filled"
        sx={{ alignItems: 'center' }}
        action={
          <>
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setOpen(false)
                navigate(`/orders/${order.id}`)
              }}
            >
              View
            </Button>
            <IconButton color="inherit" size="small" aria-label="dismiss" onClick={() => setOpen(false)}>
              <Close fontSize="small" />
            </IconButton>
          </>
        }
      >
        New order {order.order_number} · {formatMoney(order.total_amount)}
        {others > 0 ? ` (+${others} more)` : ''}
      </Alert>
    </Snackbar>
  )
}
