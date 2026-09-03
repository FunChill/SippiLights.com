/**
 * Post-build prerender: generates per-route HTML files so crawlers and AI
 * agents see real meta tags, JSON-LD, canonical URLs, and heading content
 * without executing JavaScript.
 *
 * Runs after `vite build`. Reads the built dist/index.html as a template,
 * injects route-specific SEO data, and writes route/index.html files.
 * Zero dependencies beyond Node built-ins.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = join(__dirname, '..', 'dist')
const ORIGIN = 'https://sippilights.com'

// ---------------------------------------------------------------------------
// SEO data per route — mirrors what useSEO + useJsonLd inject client-side
// ---------------------------------------------------------------------------

const LOCAL_BUSINESS = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  additionalType: 'https://schema.org/HomeAndConstructionBusiness',
  name: 'Sippi Lights',
  description:
    'Marquee letter and number rentals, LED uplighting, and event lighting for birthdays, weddings, and celebrations in the Jackson, MS metro.',
  url: 'https://sippilights.com',
  telephone: '+16018132464',
  email: 'info@sippilights.com',
  priceRange: '$70+',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Jackson',
    addressRegion: 'MS',
    postalCode: '39211',
    addressCountry: 'US',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 32.3667, longitude: -90.1372 },
  areaServed: [
    'Jackson MS', 'Brandon MS', 'Ridgeland MS', 'Madison MS',
    'Pearl MS', 'Flowood MS', 'Clinton MS', 'Byram MS',
  ].map((name) => ({ '@type': 'City', name })),
  serviceArea: {
    '@type': 'GeoCircle',
    geoMidpoint: { '@type': 'GeoCoordinates', latitude: 32.3667, longitude: -90.1372 },
    geoRadius: '80467',
  },
  sameAs: [
    'https://www.facebook.com/profile.php?id=100085220654522',
    'https://www.instagram.com/sippi.lights',
  ],
}

const FAQ_ITEMS = [
  { q: 'How much does it cost to rent marquee letters in Jackson MS?', a: 'Marquee letters and numbers rent for $70 each per event day from Sippi Lights in Jackson, MS. Delivery, professional setup, and pickup are all included in that price within 25 miles of Jackson.' },
  { q: 'How much is the deposit to reserve a date?', a: 'A single-marquee booking takes a flat $20 deposit, and orders of two or more marquees take a 25% deposit. The remaining balance is due at delivery, and you can book and pay your deposit online in about two minutes.' },
  { q: 'What is the cancellation policy?', a: 'Cancel 14 or more days before your event and your deposit is refunded in full. Within 14 days of your event, your deposit becomes a credit toward a future booking, valid for 60 days.' },
  { q: 'How far in advance should I book?', a: 'Book as early as possible — dates are first come, first served, and popular weekends fill up fast. You can check any date instantly with the live availability checker on our booking page.' },
  { q: 'What payment methods do you accept?', a: 'Deposits are paid securely online by card through Stripe. The remaining balance is due at delivery and can be paid by card or cash.' },
  { q: 'How long is the rental period?', a: 'Your rental covers one full calendar day — the day of your event. We deliver and set up before your celebration and return afterward to pick everything up, so you get the lights for the moments that matter.' },
  { q: 'Do you deliver marquee letters in the Jackson metro area?', a: 'Yes — delivery is free within 25 miles of Jackson, MS, which covers Brandon, Ridgeland, Madison, Pearl, Flowood, Clinton, and Byram. Events 26–50 miles out are welcome too with a two-marquee minimum.' },
  { q: 'Is setup and teardown included?', a: 'Always. Sippi Lights personally delivers, sets up, and picks up every rental — you never assemble, wire, or move anything.' },
  { q: 'What are the power requirements for marquee letters?', a: 'You need a standard power outlet within 25 feet of the setup spot — that\'s it. Roughly nine marquee characters can run on a single standard breaker.' },
  { q: 'Can guests move the marquee letters during the event?', a: 'No — once set up, displays should stay put for safety. If something needs to move, call or text us and we\'ll handle the relocation ourselves.' },
  { q: 'Can marquee letters be set up outdoors?', a: 'Yes, outdoor setups are welcome when the forecast shows under a 20% chance of rain and winds under 10 mph. If weather turns unsafe, we\'ll work with you to move the display indoors or reschedule.' },
  { q: 'What happens if it rains on my event day?', a: 'We watch the forecast with you in the days before your event. If rain makes an outdoor setup unsafe, we move it indoors, reschedule, or refund your deposit in full — you\'re never stuck.' },
  { q: 'What colors and finishes do the marquee letters come in?', a: 'Letters come in classic white, and numbers come in black or white. Every marquee\'s LED lighting is adjustable to any color, so the glow can match your event\'s exact color scheme.' },
  { q: 'What are the marquee letters made of?', a: 'Our marquees are professionally built letter and number frames about four feet tall, lit with warm LED strip lighting — not bulbs. They\'re freestanding, sturdy, and photograph beautifully day or night.' },
]

const FAQ_PAGE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
}

function serviceSchema(name, description, price) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: name,
    description,
    provider: { '@type': 'LocalBusiness', name: 'Sippi Lights' },
    areaServed: { '@type': 'City', name: 'Jackson MS' },
    ...(price != null
      ? { offers: { '@type': 'Offer', price: String(price), priceCurrency: 'USD', availability: 'https://schema.org/InStock' } }
      : {}),
  }
}

// Route definitions: path, title, description, JSON-LD schemas, h1 heading
const ROUTES = [
  {
    path: '/',
    title: 'Marquee Letter Rentals Jackson MS | Sippi Lights',
    description: 'Marquee letters, numbers, LED uplighting and stages for birthdays, weddings, and every celebration in Jackson, MS. $70 per marquee with free delivery within 25 miles.',
    schemas: [LOCAL_BUSINESS],
    h1: 'Marquee Letter & Number Rentals in Jackson, MS',
  },
  {
    path: '/services',
    title: 'Marquee Letters, Numbers & LED Uplighting | Sippi Lights',
    description: 'Marquee letters ($70/ea, white), marquee numbers ($70/ea, black or white), LED uplighting with custom color, and stages & arches. Serving Jackson, MS.',
    schemas: [LOCAL_BUSINESS],
    h1: 'Our Services',
  },
  {
    path: '/book',
    title: 'Book Your Date | Sippi Lights Jackson MS',
    description: 'Reserve your marquee letters or numbers online — pick your date, build your word, and pay a deposit to lock it in. Free delivery within 25 miles of Jackson, MS.',
    schemas: [],
    h1: 'Book Your Date',
  },
  {
    path: '/builder',
    title: 'Build Your Marquee Word | Sippi Lights Jackson MS',
    description: 'Type your word or number and watch it light up as a custom marquee. Pick your LED color, choose a finish, and see your price instantly.',
    schemas: [],
    h1: 'Build Your Marquee Word',
  },
  {
    path: '/portfolio',
    title: 'Event Lighting Portfolio | Sippi Lights Jackson MS',
    description: 'See Sippi Lights marquee letters, numbers, and LED uplighting in action at weddings, birthdays, and celebrations across Jackson, MS.',
    schemas: [LOCAL_BUSINESS],
    h1: 'Our Portfolio',
  },
  {
    path: '/contact',
    title: 'Check Availability & Get a Quote | Sippi Lights Jackson MS',
    description: 'Request a marquee letter, number, or uplighting quote from Sippi Lights. Call (601) 813-2464 or send your event date to check availability.',
    schemas: [LOCAL_BUSINESS],
    h1: 'Check Availability & Get a Quote',
  },
  {
    path: '/faq',
    title: 'Marquee Rental FAQ | Sippi Lights Jackson MS',
    description: 'Pricing, deposits, delivery zones, power requirements, weather policy, and everything else about renting marquee letters and event lighting in Jackson, MS.',
    schemas: [FAQ_PAGE_SCHEMA, LOCAL_BUSINESS],
    h1: 'Frequently Asked Questions',
  },
  {
    path: '/how-it-works',
    title: 'How It Works | Sippi Lights Rental Process',
    description: 'Reserve, we deliver and set up, we pick up. Learn the Sippi Lights rental process and power/weather requirements for indoor and outdoor events.',
    schemas: [LOCAL_BUSINESS],
    h1: 'How It Works',
  },
  {
    path: '/about',
    title: 'About Sippi Lights | Jackson MS Event Lighting',
    description: 'Owner-operated event lighting rentals serving the Jackson, MS metro for 2+ years. Every Sippi Lights setup is handled personally, start to finish.',
    schemas: [LOCAL_BUSINESS],
    h1: 'About Sippi Lights',
  },
  // Occasion landing pages
  {
    path: '/rentals/birthday-marquee-jackson-ms',
    title: 'Birthday Marquee Letter Rentals Jackson MS | Sippi Lights',
    description: 'Rent glowing marquee letters and numbers for birthdays in Jackson, MS — $70 per marquee with free delivery and setup within 25 miles. Check your date live.',
    schemas: [LOCAL_BUSINESS, serviceSchema('Birthday Marquee Rentals in Jackson, MS', 'Rent glowing marquee letters and numbers for birthdays in Jackson, MS — $70 per marquee with free delivery and setup within 25 miles.', 70)],
    h1: 'Birthday Marquee Rentals in Jackson, MS',
  },
  {
    path: '/rentals/wedding-marquee-jackson-ms',
    title: 'Wedding Marquee Letters & Lighting Jackson MS | Sippi Lights',
    description: 'MR & MRS marquee letters, LED uplighting, and elegant event lighting for Jackson, MS weddings. Delivered, styled, and picked up — check your date live.',
    schemas: [LOCAL_BUSINESS, serviceSchema('Wedding Marquee Letters & Lighting in Jackson, MS', 'MR & MRS marquee letters, LED uplighting, and elegant event lighting for Jackson, MS weddings.', 70)],
    h1: 'Wedding Marquee Letters & Lighting in Jackson, MS',
  },
  {
    path: '/rentals/quinceanera-marquee-jackson-ms',
    title: 'Quinceañera Marquee Numbers & Lighting Jackson MS | Sippi Lights',
    description: 'Glowing 15 marquee numbers, custom-color uplighting, and event lighting for quinceañeras in Jackson, MS. $70 per marquee, delivered and set up free within 25 miles.',
    schemas: [LOCAL_BUSINESS, serviceSchema('Quinceañera Marquee & Lighting Rentals in Jackson, MS', 'Glowing 15 marquee numbers, custom-color uplighting, and event lighting for quinceañeras in Jackson, MS.', 70)],
    h1: 'Quinceañera Marquee & Lighting Rentals in Jackson, MS',
  },
  {
    path: '/rentals/corporate-event-lighting-jackson-ms',
    title: 'Corporate Event Lighting & Marquee Rentals Jackson MS | Sippi Lights',
    description: 'Branded marquee letters, stage lighting, and LED uplighting for corporate events, galas, and grand openings in Jackson, MS. Professional setup included.',
    schemas: [LOCAL_BUSINESS, serviceSchema('Corporate Event Lighting in Jackson, MS', 'Branded marquee letters, stage lighting, and LED uplighting for corporate events, galas, and grand openings in Jackson, MS.', 70)],
    h1: 'Corporate Event Lighting in Jackson, MS',
  },
  {
    path: '/rentals/graduation-marquee-jackson-ms',
    title: 'Graduation Marquee Letters Jackson MS | Class of 2026 | Sippi Lights',
    description: 'CLASS OF 2026 marquee letters, grad year numbers, and party lighting for graduations in Jackson, MS. $70 per marquee with free delivery within 25 miles.',
    schemas: [LOCAL_BUSINESS, serviceSchema('Graduation Marquee Rentals in Jackson, MS', 'CLASS OF 2026 marquee letters, grad year numbers, and party lighting for graduations in Jackson, MS.', 70)],
    h1: 'Graduation Marquee Rentals in Jackson, MS',
  },
]

// ---------------------------------------------------------------------------
// HTML injection
// ---------------------------------------------------------------------------

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function buildHead(route) {
  const url = `${ORIGIN}${route.path === '/' ? '/' : route.path}`
  const lines = []

  lines.push(`<title>${escapeHtml(route.title)}</title>`)
  lines.push(`<meta name="description" content="${escapeHtml(route.description)}" />`)
  lines.push(`<link rel="canonical" href="${escapeHtml(url)}" />`)
  lines.push(`<meta property="og:title" content="${escapeHtml(route.title)}" />`)
  lines.push(`<meta property="og:description" content="${escapeHtml(route.description)}" />`)
  lines.push(`<meta property="og:url" content="${escapeHtml(url)}" />`)
  lines.push(`<meta name="twitter:title" content="${escapeHtml(route.title)}" />`)
  lines.push(`<meta name="twitter:description" content="${escapeHtml(route.description)}" />`)

  for (const schema of route.schemas) {
    lines.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
  }

  return lines.join('\n    ')
}

function buildNoscriptContent(route) {
  return `<noscript><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.description)}</p></noscript>`
}

function injectIntoTemplate(template, route) {
  let html = template

  // Replace the <title> tag
  html = html.replace(/<title>[^<]*<\/title>/, '')
  // Replace existing meta description if present
  html = html.replace(/<meta name="description"[^>]*\/>/, '')
  // Replace existing canonical if present
  html = html.replace(/<link rel="canonical"[^>]*\/>/, '')
  // Replace og:title
  html = html.replace(/<meta property="og:title"[^>]*\/>/, '')
  // Replace og:description
  html = html.replace(/<meta property="og:description"[^>]*\/>/, '')
  // Replace og:url
  html = html.replace(/<meta property="og:url"[^>]*\/>/, '')
  // Replace twitter:title
  html = html.replace(/<meta name="twitter:title"[^>]*\/>/, '')
  // Replace twitter:description
  html = html.replace(/<meta name="twitter:description"[^>]*\/>/, '')

  // Inject new head content before </head>
  const headContent = buildHead(route)
  html = html.replace('</head>', `    ${headContent}\n  </head>`)

  // Inject noscript content inside <div id="root">
  const noscript = buildNoscriptContent(route)
  html = html.replace('<div id="root"></div>', `<div id="root">${noscript}</div>`)

  return html
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const templatePath = join(DIST, 'index.html')
if (!existsSync(templatePath)) {
  console.error('dist/index.html not found — run vite build first')
  process.exit(1)
}

const template = readFileSync(templatePath, 'utf-8')
let count = 0

for (const route of ROUTES) {
  const html = injectIntoTemplate(template, route)

  if (route.path === '/') {
    writeFileSync(templatePath, html, 'utf-8')
  } else {
    const dir = join(DIST, route.path)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html, 'utf-8')
  }
  count++
}

console.log(`Prerendered ${count} routes into dist/`)
