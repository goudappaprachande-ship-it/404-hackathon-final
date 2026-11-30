import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { markRecordVisited } from '../utils/archiveState'

function ArchiveTransition() {
  const { pathname } = useLocation()
  const [active, setActive] = useState(false)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (pathname === '/workshop') markRecordVisited('workshop')
    else if (pathname === '/derry') markRecordVisited('derry')
    else if (pathname === '/guestbook') markRecordVisited('guestbook')
    else if (pathname !== '/') markRecordVisited('404')

    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    setActive(true)
    const timer = window.setTimeout(() => setActive(false), 360)
    return () => window.clearTimeout(timer)
  }, [pathname])

  if (!active) return null

  return (
    <div className="archive-transition" aria-hidden="true">
      <div className="archive-transition-scan" />
    </div>
  )
}

export default ArchiveTransition
