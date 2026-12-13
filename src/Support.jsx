import React, { useEffect, useRef } from 'react'
import { Heart, X } from 'lucide-react'

const lastShownKey = 'rusttrail-support-shown'
const interval = 72 * 60 * 60 * 1000

export function SupportLinks({ onSelect }) {
  return (
    <div className="supportLinks" role="group" aria-label="Support RustTrail">
      <a
        href="https://github.com/sponsors/anubhav-n-mishra"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub Sponsors"
        title="GitHub Sponsors"
        onClick={onSelect}
      >
        <img className="supportBadge" src="/github-sponsors.svg" alt="" />
        <Heart aria-hidden="true" />
        <span>Sponsor</span>
      </a>
      <a
        href="https://buymeacoffee.com/anubhav_mishra"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Buy me a coffee"
        title="Buy me a coffee"
        onClick={onSelect}
      >
        <img className="supportBadge" src="/bmc-button.svg" alt="" />
        <img className="coffeeIcon" src="/bmc-logo.svg" alt="" />
        <span>Coffee</span>
      </a>
    </div>
  )
}

export function SupportPrompt() {
  const ref = useRef(null)
  const dismiss = () => ref.current.hidePopover()
  useEffect(() => {
    const popup = ref.current
    if (!popup.showPopover) return
    const wide = matchMedia('(min-width: 1280px)')
    let timer
    function check() {
      if (!popup.isConnected || !wide.matches || document.hidden) return
      const now = Date.now()
      const last = Number(localStorage.getItem(lastShownKey))
      const elapsed = now - last
      if (last > 0 && elapsed >= 0 && elapsed < interval) {
        timer = setTimeout(schedule, interval - elapsed)
        return
      }
      localStorage.setItem(lastShownKey, String(now))
      popup.showPopover()
      timer = setTimeout(schedule, interval)
    }
    async function schedule() {
      clearTimeout(timer)
      if (!wide.matches || document.hidden) {
        popup.hidePopover()
        return
      }
      try {
        // Serialize the timestamp check across tabs when Web Locks are available.
        if (navigator.locks) await navigator.locks.request(lastShownKey, check)
        else check()
      } catch {
        // Skip the prompt if the browser cannot persist the cooldown.
      }
    }
    timer = setTimeout(schedule, 2500)
    wide.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      wide.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="supportPrompt"
      popover="auto"
      role="dialog"
      aria-labelledby="supportTitle"
    >
      <div className="between">
        <h3 id="supportTitle">
          <img src="/crab.svg" width="32" alt="" /> Support RustTrail
        </h3>
        <button className="icon" aria-label="Dismiss support prompt" onClick={dismiss}>
          <X />
        </button>
      </div>
      <p>Help me write more Rust lessons and build new practice projects.</p>
      <SupportLinks onSelect={dismiss} />
    </div>
  )
}
