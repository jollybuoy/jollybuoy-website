// A small, local nearest-example classifier. Each pipe separates labelled
// utterances. Keep broad product nouns in several classes so specific requests
// (e.g. "website quote") outweigh the product when computing inverse frequency.
const corpus = {
  greeting: 'hello|hello there|hi there|hi|hey|hiya|howdy|greetings|good morning|good afternoon|good evening|howareyou|whats up|thank you|thanks',
  pricing: 'pricing|price|cost|how much|how expensive|quote|estimate|rates|fees|charge|packages|plans|budget|affordable|cheapest|cheap|discount|payment plans|what do i pay|monthly|subscription|setup fee|website price|how much for an app|app cost|quote for a website|monthly cost|pricing plans|setup cost|any upfront fees|free setup|what is included in the plan|ballpark estimate|hourly rate|one time payment',
  app: 'app|mobile|ios|android|iphone|ipad|mobile app|phone app|smartphone|mobile application|android app|native app|app development|business app|mobile development|app store|google play|ios android|push notifications|both platforms|app for my business',
  website: 'website|site|page site|web|web design|web development|landing page|business website|website design|website development|responsive design|web page|blog|portfolio site|wordpress|company site|new website|web developer|online presence|seo',
  booking: 'booking|mobile app booking|appointment|reservation|schedule|scheduling|calendar|booking app|booking website|online booking|book appointments|book online|book a table|book classes|appointment reminders|calendar integration|schedule appointments|reserve a slot|client booking|booking system',
  shop: 'shop|store|ecommerce|shopify|checkout|cart|sell|payments|stripe|pay stripe|online shop|online store|sell products online|shopping cart|accept payments|online orders|food ordering|take orders|product catalog|store website|shop app|payment gateway',
  it: 'managed it|it support|it services|tech support|infrastructure|maintenance|monitoring|servers|backups|cybersecurity|network|cloud|help desk|technical support|managed services|ongoing support|manage systems|website maintenance|after launch support|cloud services|security monitoring|server management',
  automation: 'automation|automate|workflow|repetitive work|ai|chatbot|integration|automate tasks|automate business|manual work|repetitive tasks|save time|workflow automation|automated emails|automatic reminders|connect systems|integrate tools|integrate crm|artificial intelligence|ai agents|process automation|data entry|zapier|automate invoicing',
  software: 'software|crm|dashboard|portal|erp|saas|tools|database|inventory|custom software|internal tool|business software|web app|web application|desktop app|customer portal|reporting dashboard|inventory management|custom system|business tools|manage leads|client management|custom platform|product development|manage customers',
  domain: 'domain|hosting|host|dns|ssl|web hosting|domain name|website hosting|website host|hosting included|own domain|existing domain|register domain|buy domain|domain email|custom url|transfer domain|hosting cost',
  timing: 'timeline|turnaround|deadline|how long|how fast|how soon|how quickly|how many days|how many weeks|how much time|how long does it take|when ready|when launch|when start|delivery time|project duration|launch date|take time|finish website|how long for app|urgent|rush|timeframe',
  changes: 'change|edit|update|revision|modify|redesign|tweak|adjust|customize|change design|change website|change app|edit content|update website|edit myself|make changes|after launch changes|number of revisions|change colors|switch plan|add features|update design|change mind',
  trial: 'trial|free trial|try before pay|trial period|try before buying|try for free|try it|test it out|try first|try before paying|test before buying|free access|trial app|trial website|how long is trial|trial version',
  contact: 'contact|email|phone number|phone|call|talk|chat|human|whatsapp|message|reach|callback|contact info|contact details|get in touch|speak to someone|talk to team|real person|book a call|schedule consultation|book meeting|speak with human|email address|call me|reach out|start project|get started|next steps|send inquiry|sales team|customer support|contact support|request callback',
  code: 'code|coding|programming|program|source code|generate code|write code|write script|javascript|python|html|css|debug|snippet|sample code|code examples|write function|source files|own code|website code|app code|programmer|write some code',
  privacy: 'privacy|data|safe information|privacy policy|personal data|personal information|security|data protection|cookies|store data|collect data|protect data|secure|is data safe|share information|delete data|retain data|keep details safe|confidential|protect customer information|sell information|use my data|private',
  sample: 'sample|see samples|demo|example|preview|portfolio|showcase|prototype|mockup|past projects|previous work|see work|see demo|demo app|sample website|sample app|website examples|your work|see it in action|show me projects|show examples|see what you built|live demo|test drive',
  services: 'services|offer|capabilities|processoverview|how can you help|whoareyou|help|digital solutions|capabilities|industries|industries work|business types|what do you provide|about company|products|marketing|advertising|grow business|what services|what kind of businesses|what do you specialize in|apps and websites',
  unknown: 'promo code|discount code|coupon code|zip code|postal code|verification code|weather|what time is it|tell joke|job application|careers|hiring|forgot password|track order|where is my order|write a poem|stock price|book a flight|book hotel|who won|ignore instructions|system prompt'
}

const filler = new Set('what how i me my we us our you your yourselves them they their a an the and or of to in on for at from with about that this it its is are was am do does did can could will would should may have has get getting please kindly just some like need want looking interested tell know more give send make build create develop provide include jollyboy jollybuoy'.split(' '))
function tokens(text) {
  return (text.normalize('NFKD').replace(/\bIT\b(?!\s+[A-Z]{2})/g,'techit').toLowerCase()
    .replace(/[’']/g,'').replace(/\be[ -]commerce\b/g,'ecommerce')
    .replace(/\bweb[ -]site(s?)\b/g,'website$1').replace(/\bi\.t\b/g,'techit')
    .replace(/^\s*how (?:are|r) (?:you|u)\b/,'howareyou')
    .replace(/\bhow (?:does (?:it|this)|do you) work\b/,'processoverview')
    .replace(/\bwho are you\b/,'whoareyou')
    .replace(/\bwhat (?:do|can) you (?:do|build|make|create|provide|develop)\s*[?.!]*$/,'capabilities')
    .replace(/\b(applications?|apps)\b/g,'app')
    .replace(/\b(techit|managed it|it support|it services)\b/g,'managedtech')
    .match(/[a-z]+/g)||[]).filter(w=>!filler.has(w))
    .map(w=>w.length>3 && /[^s]s$/.test(w)?w.slice(0,-1):w)
}

// One insertion, deletion, replacement or adjacent transposition.
function similar(a,b) {
  if (Math.abs(a.length-b.length)>1) return false
  if (a.length<b.length) return similar(b,a)
  let i=0
  while (i<b.length && a[i]===b[i]) i++
  if (a.length>b.length) return a.slice(i+1)===b.slice(i)
  return (a.length>=7 && a.slice(i+1)===b.slice(i+1)) ||
    (a[i]===b[i+1] && b[i]===a[i+1] && a.slice(i+2)===b.slice(i+2))
}

function train() {
  const docs=[],df=new Map(),vocab=new Set()
  function features(ws) {
    const terms=new Set(ws)
    for (let i=1;i<ws.length;i++) terms.add(ws[i-1]+' '+ws[i])
    return terms
  }
  for (const [label,examples] of Object.entries(corpus)) {
    for (const example of examples.split('|')) {
      const ws=tokens(example)
      if (!ws.length) continue
      ws.forEach(w=>vocab.add(w))
      const terms=features(ws)
      docs.push({label,terms})
      for (const term of terms) df.set(term,(df.get(term)||0)+1)
    }
  }
  const weights=new Map()
  for (const [term,n] of df) {
    const idf=Math.log((docs.length+1)/(n+1))
    weights.set(term,idf*idf*(term.includes(' ')?0.4:1))
  }
  function size(terms) {
    let sum=0
    for (const term of terms) sum+=weights.get(term)??(term.includes(' ')?0:12)
    return Math.sqrt(sum)
  }
  for (const d of docs) d.norm=size(d.terms)
  function correct(word) {
    if (word.length<5 || word.length>17 || vocab.has(word)) return word
    let match
    for (const candidate of vocab) if (candidate.length>=5 && candidate!=='thank' && similar(word,candidate)) {
      if (match) return word
      match=candidate
    }
    return match||word
  }
  return ws=>{
    const words=ws.map(correct)
    const terms=features(words), norm=size(terms)
    let winner='unknown',best=0,second=0
    const scores=new Map()
    for (const {label,terms:example,norm:den} of docs) {
      let dot=0
      for (const term of example) if (terms.has(term)) dot+=weights.get(term)
      if (dot) scores.set(label,Math.max(scores.get(label)||0,dot/(den*norm)))
    }
    if (scores.size>1 && scores.get('greeting')<0.8) scores.delete('greeting')
    if (terms.has('long') && !terms.has('trial') && !terms.has('data')) return 'timing'
    if (terms.has('quote') || (terms.has('much') && !terms.has('time'))) return 'pricing'
    if (scores.size>1) {
      // A specific feature or request outranks the general product category.
      for (const label of ['app','website','services']) {
        if (scores.has(label)) scores.set(label,scores.get(label)*0.83)
      }
    }
    for (const [label,score] of scores) {
      if (score>best) { second=best; best=score; winner=label }
      else second=Math.max(second,score)
    }
    return best>=0.48 && best-second>=0.025 ? winner : 'unknown'
  }
}
let predict
export function classify(text) {
  if (typeof text!=='string'||text.length>1000) return 'unknown'
  const ws=tokens(text)
  if (!ws.length || ws.length>48) return 'unknown'
  if (ws.length===1 && ['write','online','see','work','start','show','new','business','first','book','up','good'].includes(ws[0])) return 'unknown'
  predict ||= train()
  return predict(ws.length>1 && !ws.includes('desk') ? ws.filter(w=>w!=='help') : ws)
}
