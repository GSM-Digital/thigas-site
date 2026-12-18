'use client'

import { useEffect } from 'react'

const WATCH_MS = 5000
const MANUAL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '])

/** Mantém a âncora alinhada enquanto scripts, imagens e fontes ainda mudam o layout. */
export function AnchorScroll() {
  useEffect(() => {
    let stop: (() => void) | undefined
    let clickTimer = 0

    function start() {
      stop?.()
      stop = undefined
      const hash = location.hash
      if (!hash || hash === '#') return
      let id: string
      try { id = decodeURIComponent(hash.slice(1)) } catch { return }
      const target = document.getElementById(id)
      if (!target) return

      let active = true
      let frame = 0
      let settled = false
      let ownScrollUntil = 0
      let layoutChangedAt = performance.now()
      const expectedTop = () => {
        const root = getComputedStyle(document.documentElement)
        const style = getComputedStyle(target)
        return (parseFloat(root.scrollPaddingTop) || 0) + (parseFloat(style.scrollMarginTop) || 0)
      }
      const align = () => {
        frame = 0
        if (!active || document.getElementById(id) !== target || location.hash !== hash) return
        const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        const desired = Math.min(maximum, Math.max(0, window.scrollY + target.getBoundingClientRect().top - expectedTop()))
        if (Math.abs(window.scrollY - desired) > 2) {
          ownScrollUntil = performance.now() + 200
          target.scrollIntoView({ block: 'start', behavior: 'instant' })
        }
      }
      const queue = () => { if (active && !frame) frame = requestAnimationFrame(align) }
      const cancel = () => { stop?.(); stop = undefined }
      const onKey = (event: KeyboardEvent) => { if (MANUAL_KEYS.has(event.key)) cancel() }

      // Os scripts da home inserem cards depois da hidratação. Observar cada seção
      // captura a mudança mesmo quando ela ocorre acima do destino.
      let initial = true
      const resize = new ResizeObserver(() => {
        if (initial) { initial = false; return }
        layoutChangedAt = performance.now()
        queue()
      })
      const main = target.closest('main') || document.querySelector('main')
      if (main) {
        resize.observe(main)
        for (const section of main.querySelectorAll(':scope > section')) resize.observe(section)
      }
      resize.observe(target)

      // A rolagem nativa continua suave quando o layout já está estável.
      const onScrollEnd = () => { settled = true; queue() }
      const onScroll = () => {
        if (!settled || performance.now() < ownScrollUntil) return
        requestAnimationFrame(() => {
          if (active && performance.now() - layoutChangedAt > 150 && performance.now() > ownScrollUntil) cancel()
        })
      }
      window.addEventListener('scrollend', onScrollEnd)
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('load', queue)
      window.addEventListener('resize', queue)
      window.addEventListener('wheel', cancel, { passive: true, capture: true })
      window.addEventListener('touchstart', cancel, { passive: true, capture: true })
      window.addEventListener('pointerdown', cancel, true)
      window.addEventListener('keydown', onKey, true)
      const timeout = window.setTimeout(cancel, WATCH_MS)
      const fallback = window.setTimeout(queue, 600)
      void document.fonts?.ready.then(queue)

      stop = () => {
        active = false
        resize.disconnect()
        if (frame) cancelAnimationFrame(frame)
        clearTimeout(timeout)
        clearTimeout(fallback)
        window.removeEventListener('scrollend', onScrollEnd)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('load', queue)
        window.removeEventListener('resize', queue)
        window.removeEventListener('wheel', cancel, true)
        window.removeEventListener('touchstart', cancel, true)
        window.removeEventListener('pointerdown', cancel, true)
        window.removeEventListener('keydown', onKey, true)
      }
    }

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href]')
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const url = new URL(link.getAttribute('href')!, location.href)
      if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search && url.hash) {
        clearTimeout(clickTimer)
        clickTimer = window.setTimeout(start, 0)
      }
    }

    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', start)
    window.addEventListener('popstate', start)
    start()
    return () => {
      stop?.()
      clearTimeout(clickTimer)
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', start)
      window.removeEventListener('popstate', start)
    }
  }, [])
  return null
}
