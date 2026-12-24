'use strict'

// Keep the shared field definitions and replace only the project review.
// Netlify registers this static HTML at deploy time and injects form-name.
module.exports = function enableQuote(main) {
  const contact = /<form id="project-form">(.*?)<button [^>]*type="submit".*?<\/form>\s*<div class="review" hidden>.*?<p role="status"><\/p><\/div>/s
  if (!main.includes('id="project-form"')) return main
  if (!contact.test(main)) throw Error('Contact template changed. Check the project enquiry fields and review.')
  return main.replace(contact, (_, fields) => `<form id="project-form" name="quote" method="POST" data-netlify="true" netlify-honeypot="bot-field" autocomplete="off">
    ${fields.trim()}
    <input type="hidden" name="email" value="">
    <input type="hidden" name="phone" value="">
    <label hidden>Leave this blank<input name="bot-field" tabindex="-1" autocomplete="off"></label>
    <button type="submit" class="btn primary" disabled>Review request</button>
    <p class="form-note"><span>Enable JavaScript to review your request or email us directly.</span> <a class="under" href="@/privacy/index.html">Privacy</a></p>
  </form>
  <div class="review quote-review" hidden>
    <h2 tabindex="-1">Review your request</h2>
    <p class="quote-intro"></p>
    <textarea readonly rows="8" aria-label="Request summary" autocomplete="off"></textarea>
    <div class="quote-actions">
      <button type="button" class="btn primary quote-send">Send request</button>
      <button type="button" class="edit under">Edit details</button>
    </div>
    <p class="quote-update" aria-live="polite" aria-atomic="true"></p>
    <div class="quote-alternate">
      <a class="draft-link under">Open email app</a>
      <button type="button" class="copy under">Copy draft</button>
    </div>
    <p role="status"></p>
  </div>`)
}
