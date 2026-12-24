export function workflow(root) {
  if (!root) return
  const options = [...root.querySelectorAll('.wf-options button')]
  const cases = [...root.querySelectorAll('.wf-case')]
  const label = root.querySelector('.wf-label')
  const status = root.querySelector('[role=status]')
  const run = root.querySelector('.wf-run')
  const ctrl = new AbortController()
  let timer, active = 0
  function select(i) {
    clearTimeout(timer)
    active = i
    cases.forEach((panel, n) => {
      panel.hidden = i !== n
      options[n].setAttribute('aria-pressed', String(i === n))
      panel.querySelectorAll('li').forEach(li => li.removeAttribute('data-state'))
    })
    label.textContent = 'Simulation'
    status.textContent = cases[i].dataset.prompt
    run.textContent = 'Run demo'
    run.disabled = false
  }
  function start() {
    clearTimeout(timer)
    const current = cases[active]
    const steps = [...current.querySelectorAll('li')]
    steps.forEach(li => li.removeAttribute('data-state'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let n = 0
    label.textContent = 'Simulation running'
    run.disabled = true
    run.textContent = 'Running…'
    function advance() {
      if (n) steps[n-1].dataset.state = 'done'
      if (n === steps.length) {
        label.textContent = 'Simulation complete'
        status.textContent = current.dataset.result
        run.textContent = 'Run again'
        run.disabled = false
        return
      }
      const node = steps[n++]
      node.dataset.state = 'current'
      status.textContent = node.querySelector('.wf-note').textContent
      timer = setTimeout(advance, reduced ? 450 : 930)
    }
    advance()
  }
  options.forEach((b, i) => b.addEventListener('click', () => { if (i !== active) select(i) }, {signal:ctrl.signal}))
  run.addEventListener('click', start, {signal:ctrl.signal})
  return () => { clearTimeout(timer); ctrl.abort() }
}
