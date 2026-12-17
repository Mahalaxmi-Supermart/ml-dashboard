import { useEffect } from 'react'
import { NEW_ORDERS_POLL_MS } from '../pages/orders/ordersTypes'
import { pollConfirmedRequest, resetNewOrdersPoll } from '../redux/reducers/ordersSlice'
import { useAppDispatch } from './reduxHooks'

/**
 * Checks for newly confirmed orders while the staff layout is mounted. Skips polls while
 * the tab is hidden and catches up as soon as it is shown again.
 */
export function useNewOrdersPoll() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const poll = () => {
      if (!document.hidden) dispatch(pollConfirmedRequest())
    }
    poll()
    const id = window.setInterval(poll, NEW_ORDERS_POLL_MS)
    document.addEventListener('visibilitychange', poll)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', poll)
      dispatch(resetNewOrdersPoll())
    }
  }, [dispatch])
}
