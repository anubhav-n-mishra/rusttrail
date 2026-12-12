import React, { useEffect, useState } from 'react'
import { cacheInfo, hasCompiler, engineFiles } from './state'
import { runtime } from './runner'
const size = (n) => (n == null ? 'Unavailable' : (n / 1e6).toFixed(1) + ' MB')
export default function Storage({ app }) {
  const [data, set] = useState({}),
    [busy, work] = useState(false),
    [message, show] = useState('')
  async function refresh() {
    const info = await cacheInfo()
    const estimates = await navigator.storage?.estimate?.().catch(() => null)
    set({
      ...info,
      usage: estimates?.usage,
      persistent: await navigator.storage?.persisted?.().catch(() => false),
    })
    app.setCompiler(info.count === engineFiles.length)
  }
  useEffect(() => {
    refresh()
  }, [])
  async function download() {
    work(true)
    show('Preparing a test program…')
    try {
      const engine = await runtime()
      const result = await engine.run('fn main(){println!("ready");}', {
        onProgress: (p) => show(p.message),
      })
      show(
        result.failed
          ? result.stderr
          : (await hasCompiler())
            ? 'All compiler files saved.'
            : 'Run succeeded but the browser did not retain the compiler. Check free space and private browsing settings.',
      )
    } catch (e) {
      show(e.message)
    } finally {
      await refresh()
      work(false)
    }
  }
  return (
    <div className="storage">
      <div className="between">
        <strong>Compiler files</strong>
        <span>
          {data.count ?? 0} / 4 · {size(data.bytes)}
        </span>
      </div>
      <progress value={data.bytes || 0} max={engineFiles.reduce((t, f) => t + f[1], 0)} />
      <div className="between">
        <strong>Estimated site storage</strong>
        <span>{size(data.usage)}</span>
      </div>
      <p>
        The compiler is saved in this browser’s Cache Storage. Your device may report it under website
        data separately from the app. The file total uses known download sizes. Browser estimates can
        include other caches and rounding.
      </p>
      <div className="actions">
        {!app.compiler && (
          <button className="secondary" disabled={busy || !app.online} onClick={download}>
            Download compiler · 74 MB
          </button>
        )}
        <button className="secondary" disabled={busy} onClick={refresh}>
          Refresh
        </button>
        {!data.persistent && navigator.storage?.persist && (
          <button
            className="secondary"
            onClick={async () => {
              const ok = await navigator.storage.persist().catch(() => false)
              show(
                ok
                  ? 'Storage protection granted.'
                  : 'Browser declined persistent storage. Keep a backup.',
              )
              refresh()
            }}
          >
            Request persistence
          </button>
        )}
      </div>
      {data.persistent && <p>Persistent storage granted.</p>}
      <p role="status">{message}</p>
    </div>
  )
}
