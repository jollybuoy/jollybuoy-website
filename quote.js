// The first submit still uses the shared validator and prepares the email draft.
// Only a separate, explicit click on a registered HTTPS form can send it.
export function bindQuote(form, review, signal) {
  const send = review.querySelector('.quote-send')
  if (!send || form.id !== 'project-form') return
  const heading = review.querySelector('h2')
  const intro = review.querySelector('.quote-intro')
  const update = review.querySelector('.quote-update')
  const edit = review.querySelector('.edit')
  const alternate = review.querySelector('.quote-alternate')
  const registered = form.querySelector('input[type="hidden"][name="form-name"]')
  const preview = window.JollyInline || location.protocol !== 'https:' ||
    /^(?:localhost|.*\.localhost|127\..*|\[::1\])$/.test(location.hostname)
  const direct = !preview && registered?.value === 'quote' && !form.hasAttribute('data-netlify')
  const action = preview ? 'Preview submission' : 'Send request'
  let busy = false
  let sent = false

  form.querySelector('.form-note span').textContent = preview
    ? 'Private preview. You can review the request without sending it.'
    : direct ? 'Review your details first. Only Send request submits the form.' : 'Review your request and send it from your email app.'
  function resetReview() {
    intro.textContent = preview ? 'Preview submission sends nothing. Open your email app to send this to sales@jollybuoy.com.'
      : direct ? 'Send this to JollyBuoy here or use your email app.' : 'Open your email app to send this request, or copy the draft.'
    send.hidden = !preview && !direct
    send.textContent = action
    update.textContent = ''
    update.classList.remove('error')
  }
  resetReview()
  edit.addEventListener('click', () => {
    resetReview()
    // Netlify can insert its hidden input before the first visible field.
    form.elements.business.focus()
  }, { signal })

  send.addEventListener('click', async () => {
    if (busy || sent || review.hidden || !form.hidden) return
    if (preview) {
      send.hidden = true
      intro.textContent = 'Open your email app to send this request to JollyBuoy.'
      update.textContent = 'Preview complete. Nothing was sent.'
      edit.focus()
      return
    }
    if (!direct) return

    const request = new AbortController()
    const cancel = () => request.abort()
    signal.addEventListener('abort', cancel, { once: true })
    const timeout = setTimeout(cancel, 15000)
    busy = true
    send.disabled = edit.disabled = true
    alternate.hidden = true
    send.textContent = 'Sending…'
    update.textContent = ''
    update.classList.remove('error')
    review.querySelector('[role=status]').textContent = ''
    try {
      const data = new URLSearchParams(new FormData(form))
      // Netlify uses the field named email as the customer's Reply-To.
      // Leave it empty on callback requests and keep the original reply for review.
      const contact = (data.get('reply') || '').trim()
      const byEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
      data.set('email', byEmail ? contact : '')
      data.set('phone', byEmail ? '' : contact)
      if (data.get('form-name') !== 'quote' || data.get('bot-field')) throw Error('Invalid form')
      const response = await fetch('/', {
        method: 'POST', mode: 'same-origin', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: data.toString(), signal: request.signal
      })
      if (!response.ok) throw Error('Request rejected')
      if (signal.aborted) return
      sent = true
    } catch {
      if (signal.aborted) return
      update.classList.add('error')
      update.textContent = 'We couldn’t confirm your submission. Try again or send the draft from your email app.'
      send.textContent = 'Try again'
      send.disabled = edit.disabled = alternate.hidden = false
      return
    } finally {
      clearTimeout(timeout)
      signal.removeEventListener('abort', cancel)
      busy = false
    }

    heading.textContent = 'Request submitted'
    intro.textContent = 'Thank you. We’ll follow up by email or phone.'
    send.hidden = edit.hidden = true
    const summary = review.querySelector('textarea')
    summary.hidden = true
    summary.value = ''
    review.querySelector('.draft-link').removeAttribute('href')
    form.reset()
    heading.focus()
  }, { signal })
  form.querySelector('[type="submit"]').disabled = false
}
