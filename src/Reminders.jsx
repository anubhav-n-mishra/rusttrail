import React, { useState, useEffect } from 'react'
import { Bell, Timer, CalendarDays, X } from 'lucide-react'
import { date, saveFile } from './state'
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const planKey = 'rusttrail-plan'
const first = { times: ['18:00'], minutes: 20, days: 30, start: date(), enabled: false }
const permission = () => globalThis.Notification?.permission || 'unavailable'
export function calendar(plan) {
  const entries = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Amvelt//RustTrail//EN',
    'CALSCALE:GREGORIAN',
  ]
  const stamp = new Date().toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z'
  for (const time of plan.times) {
    const start = plan.start.replaceAll('-', '') + 'T' + time.replace(':', '') + '00'
    entries.push(
      'BEGIN:VEVENT',
      'UID:' + start + '@rusttrail.amvelt',
      'DTSTAMP:' + stamp,
      'DTSTART:' + start,
      'DURATION:PT' + plan.minutes + 'M',
      'RRULE:FREQ=DAILY;COUNT=' + plan.days,
      'SUMMARY:RustTrail study session',
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Time for Rust',
      'END:VALARM',
      'END:VEVENT',
    )
  }
  return [...entries, 'END:VCALENDAR', ''].join('\r\n')
}
async function display(title, body, tag) {
  if (permission() !== 'granted') return false
  try {
    const registration = await navigator.serviceWorker?.getRegistration()
    if (!registration?.active) return false
    await registration.showNotification(title, {
      body,
      tag,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
    })
    return true
  } catch {
    return false
  }
}
export function useStudy() {
  const [plan, set] = useState(() => read(planKey, first))
  const [end, until] = useState(() => read('rusttrail-end', 0))
  const [alert, tell] = useState('')
  const [left, tick] = useState(0)
  function store(key, v) {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      tell('Storage unavailable. Keep this window open.')
    }
  }
  function start(minutes) {
    const t = minutes ? Date.now() + minutes * 60000 : 0
    until(t)
    store('rusttrail-end', t)
    tell('')
  }
  function save(p) {
    set(p)
    store(planKey, p)
    tell('')
  }
  useEffect(() => {
    function check() {
      const now = new Date(),
        today = date(now)
      const key = today + 'T' + now.toTimeString().slice(0, 5)
      const passed = (Date.parse(today) - Date.parse(plan.start)) / 86400000
      tick(Math.max(0, Math.ceil((end - now) / 1000)))
      if (end && end <= now) {
        start(0)
        tell('Session complete. Take a stretch break.')
        display('RustTrail by Amvelt', 'Session complete. Take a stretch break.', 'finish')
      } else if (
        plan.enabled &&
        passed >= 0 &&
        passed < plan.days &&
        plan.times.includes(key.slice(-5)) &&
        read('rusttrail-sent', '') !== key
      ) {
        store('rusttrail-sent', key)
        const text = 'Ready for ' + plan.minutes + ' minutes of Rust?'
        tell(text)
        display('RustTrail by Amvelt', text, key)
      }
    }
    check()
    const id = setInterval(check, end ? 1000 : 15000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [plan, end])
  return {
    plan,
    save,
    start,
    alert,
    tell,
    remaining: left ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : '',
  }
}
export function StudyNotice({ study }) {
  const { alert, remaining, start, plan, tell } = study
  if (!alert && !remaining) return null
  return (
    <div className="studyNotice" role="status">
      <Timer />
      {remaining || alert}
      {remaining ? (
        <button onClick={() => start(0)}>End</button>
      ) : (
        <>
          <button onClick={() => start(plan.minutes)}>Start</button>
          <button title="Dismiss" onClick={() => tell('')}>
            <X />
          </button>
        </>
      )}
    </div>
  )
}
export function Reminders({ app }) {
  const { study, open, notify } = app
  const [p, change] = useState(study.plan)
  const [message, say] = useState('')
  const patch = (v) => change({ ...p, ...v })
  const count = p.times.length
  function frequency(n) {
    if (!n) return
    const times = p.times.slice(0, n)
    for (let i = 0; times.length < n; i++) {
      const time = String((8 + i) % 24).padStart(2, '0') + ':00'
      if (!times.includes(time)) times.push(time)
    }
    patch({ times })
  }
  const valid = () => {
    if (new Set(p.times).size !== count) {
      say('Choose a different time for each reminder.')
      return false
    }
    return true
  }
  async function enable() {
    try {
      if (permission() === 'default') await Notification.requestPermission()
      say(
        (await display('RustTrail by Amvelt', 'Your notifications are ready.', 'test'))
          ? 'Test notification sent.'
          : 'System notifications unavailable. Check device permissions or use the calendar option.',
      )
    } catch {
      say('Notifications are unavailable here. Try the installed app.')
    }
  }
  return (
    <form
      className="planner"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid()) return
        study.save({ ...p, times: [...p.times].sort(), enabled: true })
        notify('Daily reminders saved')
        open(null)
      }}
    >
      <p>{study.plan.enabled ? 'Daily reminders enabled' : 'Set a daily routine'} · Local device time</p>
      <div className="planGrid">
        <label>
          Sessions per day
          <select value={count} onChange={(e) => frequency(+e.target.value)}>
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label>
          Minutes per session
          <input
            required
            type="number"
            min="1"
            max="720"
            value={p.minutes || ''}
            onChange={(e) => patch({ minutes: +e.target.value })}
          />
        </label>
        <label>
          First day
          <input
            required
            type="date"
            value={p.start}
            onChange={(e) => patch({ start: e.target.value })}
          />
        </label>
        <label>
          Number of days
          <input
            required
            type="number"
            min="1"
            max="3650"
            value={p.days || ''}
            onChange={(e) => patch({ days: +e.target.value })}
          />
        </label>
        {p.times.map((time, i) => (
          <label key={i}>
            Reminder {i + 1}
            <input
              required
              type="time"
              value={time}
              onChange={(e) => patch({ times: p.times.map((v, j) => (j === i ? e.target.value : v)) })}
            />
          </label>
        ))}
      </div>
      <div className="actions">
        <button className="primary">Save reminders</button>
        {study.plan.enabled && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              study.save({ ...study.plan, enabled: false })
              open(null)
              notify('Reminders paused')
            }}
          >
            Pause
          </button>
        )}
        <button
          type="button"
          className="secondary"
          onClick={(e) => {
            if (e.target.closest('form').reportValidity()) {
              study.start(p.minutes)
              open(null)
            }
          }}
        >
          <Timer />
          Start now
        </button>
      </div>
      <h3>Alerts</h3>
      <p>
        In-app reminders work while RustTrail is running. Your device can suspend background timers. For
        alerts when closed, import this schedule into your calendar and check that alerts are enabled.
        Calendar events are separate and must be edited there.
      </p>
      <div className="actions">
        <button className="secondary" type="button" onClick={enable}>
          <Bell />
          Enable & test
        </button>
        <button
          className="secondary"
          type="button"
          onClick={(e) => {
            if (e.target.closest('form').reportValidity() && valid())
              saveFile('RustTrail.ics', calendar(p), 'text/calendar')
          }}
        >
          <CalendarDays />
          Save calendar
        </button>
      </div>
      <p role="status">{message}</p>
    </form>
  )
}
