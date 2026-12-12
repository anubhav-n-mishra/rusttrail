// Add a blocking WASI stdin descriptor only for runs that supply a shared buffer.
// This function is serialized into the pinned Rust worker. Never block the UI thread.
function terminalInput(buffer, fd) {
  const signal = new Int32Array(buffer, 0, 1)
  const bytes = new Uint8Array(buffer, 4)
  let offset = 0
  fd.fd_read = (size) => {
    if (!size) return { ret: 0, data: new Uint8Array() }
    while (Atomics.load(signal, 0) === 0) Atomics.wait(signal, 0, 0)
    const length = Atomics.load(signal, 0)
    if (length < 0) return { ret: 0, data: new Uint8Array() }
    const data = bytes.slice(offset, Math.min(offset + size, length))
    offset += data.length
    if (offset === length) {
      offset = 0
      Atomics.store(signal, 0, 0)
    }
    return { ret: 0, data }
  }
  return fd
}

export function bridge(source) {
  // Refuse to generate a broken runtime if the upstream integration points change.
  const edits = [
    // The mobile runner uses rustc directly. Keep build and check from executing user code.
    [
      'r("linking",',
      'if(n.stdin?.action==="check"){l({type:"result",memory:{compilerBytes:y,programBytes:0}});return}r("linking",',
    ],
    [
      'r("running",',
      'if(n.stdin?.action==="build"){globalThis.postMessage({type:"handover",payload:{build:w.wasm}});l({type:"result",memory:{compilerBytes:y,programBytes:0}});return}r("running",',
    ],
    ['receiveFromWorker(e){', 'receiveFromWorker(e){if(e?.build){this.build=e.build;return}'],
    [
      'interactiveStdin:!1,async editorLanguage()',
      'get build(){return l.build},interactiveStdin:!1,async editorLanguage()',
    ],
    [
      '...Ze,"-o",Ct',
      '...Ze.map(v=>n.stdin?.release?({"opt-level=0":"opt-level=2","debug-assertions=on":"debug-assertions=off","overflow-checks=on":"overflow-checks=off"}[v]??v):v),...(n.stdin?.action==="test"?["--test"]:[]),"-o",Ct',
    ],
    [
      'if(p.outcome==="compiler-failure"&&Ot(p.trap))',
      'if(!n.stdin?.release&&n.stdin?.action!=="test"&&p.outcome==="compiler-failure"&&Ot(p.trap))',
    ],
    [
      'stdin:Ut.encode(n.stdin??"")',
      'stdin:n.stdin?.channel??Ut.encode(n.stdin?.text??n.stdin??""),args:["main",...(n.stdin?.args??[])]',
    ],
    [
      'new ee(new I(e)),a("stdout")',
      'e instanceof Uint8Array?new ee(new I(e)):terminalInput(e,new ee(new I(new Uint8Array))),a("stdout")',
    ],
    [
      'get source(){return o}',
      'get source(){return ' + JSON.stringify(terminalInput.toString() + '\n') + '+o}',
    ],
    // WASI argument sizes are measured in UTF-8 bytes.
    ['c+=u.length+1', 'c+=new TextEncoder().encode(u).length+1'],
  ]
  for (const [before, after] of edits) {
    if (source.split(before).length !== 2) throw Error('Unexpected Rust worker format: ' + before)
    source = source.replace(before, () => after)
  }
  return source
}
