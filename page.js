import { initDownloads } from './downloads.js'
import { messages } from './translations.js'
import { demoPage } from './settings.js'

import { features } from './features.js'
const dialog = document.querySelector('.viewer')
const slider = document.querySelector('.feature-slider')
const picker = document.querySelector('.feature-picker select')
const ordinal = index => String(index + 1).padStart(2, '0')
features.forEach((_, index) => picker.add(new Option('', String(index))))
picker.addEventListener('change', () => showScene(picker.selectedIndex))
const languageButton = document.querySelector('.lang')
const themeButton = document.querySelector('.theme-toggle')
const themeKey = 'elci-landing-theme'
let preferredTheme
try { preferredTheme = localStorage.getItem(themeKey) } catch { /* Storage is optional. */ }
let sceneIndex = 0
let language = 'tr'
try {
  if (localStorage.getItem('elci-landing-language') === 'en') language = 'en'
} catch { /* Keep the default language if storage is unavailable. */ }

const stage = document.querySelector('.demo-stage')
const startButton = document.querySelector('.demo-start')
const status = document.querySelector('.demo-status')
let frame, deadline, statusKey
function demoLabels() {
  if (frame) frame.title = messages[language].sandboxFrame
  status.hidden = !statusKey
  status.textContent = statusKey ? messages[language][statusKey] : ''
}
function demoPreferences() {
  frame?.contentWindow?.postMessage({type:'elci-demo:preferences',lang:language,theme:document.documentElement.dataset.theme}, '*')
}
function launchDemo() {
  clearTimeout(deadline)
  frame = document.createElement('iframe')
  frame.setAttribute('sandbox','allow-scripts allow-downloads')
  const url = new URL(demoPage, document.baseURI)
  url.search = new URLSearchParams({lang:language,theme:document.documentElement.dataset.theme})
  frame.src = url.href
  stage.hidden = false
  stage.replaceChildren(frame)
  statusKey = 'sandboxLoading'
  demoLabels()
  deadline = setTimeout(() => {statusKey='sandboxError';demoLabels()},20000)
}
window.addEventListener('message', event => {
  if (!frame || event.source !== frame.contentWindow || event.data?.type !== 'elci-demo:ready') return
  clearTimeout(deadline)
  statusKey = null
  demoLabels()
  demoPreferences()
})
startButton.addEventListener('click', launchDemo)

document.querySelector('.web-open').addEventListener('click', () => {
  launchDemo()
  document.querySelector('#demo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
})

function showScene(index) {
  sceneIndex = (index + features.length) % features.length
  const feature = features[sceneIndex]
  const [title, caption] = feature[language]
  picker.selectedIndex = sceneIndex
  document.querySelector('.feature-title').textContent = title
  document.querySelector('.feature-caption').textContent = caption
  const number = ordinal(sceneIndex)
  document.querySelector('.slide-count').textContent = `${number} / ${features.length}`
  document.querySelectorAll('.screen-button img, .viewer img').forEach(image => {
    image.src = `./assets/screens/${feature.key}-${language}.webp`
    image.alt = caption
    markImageLoaded(image)
  })
  document.querySelector('#viewer-title').textContent = title
}

function renderTheme() {
  const theme = preferredTheme === 'light' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme
  const label = messages[language][theme === 'dark' ? 'switchToLight' : 'switchToDark']
  themeButton.setAttribute('aria-label', label)
  themeButton.title = label
  demoPreferences()
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()
}

themeButton.addEventListener('click', () => {
  preferredTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem(themeKey, preferredTheme) } catch { /* The choice still applies in this tab. */ }
  renderTheme()
})
window.addEventListener('storage', event => {
  if (event.key === themeKey || event.key === null) {
    preferredTheme = event.newValue
    renderTheme()
  }
})

const renderDownloads = initDownloads(() => messages[language])

const platform = /windows/i.test(navigator.userAgent) ? 'windows' : /macintosh|mac os x/i.test(navigator.userAgent) ? 'macos' : 'other'
const primaryDownload = document.querySelector('.primary-download span')
function renderPlatform() {
  const copy = messages[language]
  primaryDownload.textContent = copy[platform === 'macos' ? 'downloadMac' : platform === 'windows' ? 'downloadWindows' : 'downloadDesktop']
}

const heroWindow = document.querySelector('.hero-window')
document.querySelectorAll('.os-switcher [data-os]').forEach(button => {
  button.addEventListener('click', () => {
    heroWindow.dataset.frame = button.dataset.os
    document.querySelectorAll('.os-switcher [data-os]').forEach(option => option.setAttribute('aria-pressed', String(option === button)))
  })
})
const initialFrame = platform === 'other' ? 'web' : platform
heroWindow.dataset.frame = initialFrame
document.querySelectorAll('.os-switcher [data-os]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.os === initialFrame)))

const requestStatus = document.querySelector('.request-status')
const heroPreview = document.querySelector('.hero-preview')
let requestTimer
function fireSampleRequest() {
  clearTimeout(requestTimer)
  requestStatus.hidden = true
  heroPreview.classList.remove('is-firing')
  void heroPreview.offsetWidth
  heroPreview.classList.add('is-firing')
  requestTimer = setTimeout(() => {
    requestStatus.hidden = false
    heroPreview.classList.remove('is-firing')
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520)
}
document.querySelector('.send-request').addEventListener('click', fireSampleRequest)
setTimeout(fireSampleRequest, 1200)

const tourScenes = {
  collections: ['collections', 'collectionTitle', 'collectionCopy'],
  environment: ['environment', 'environmentTitle', 'environmentCopy'],
  request: ['request', 'responseTitle', 'responseCopy'],
  workspaces: ['workspaces', 'themeTitle', 'themeCopy']
}
const tourImage = document.querySelector('.tour-image-content')
const tourStage = document.querySelector('.tour-stage')
const tourCaption = document.querySelector('.tour-caption-text')
let activeTourScene = 'collections'
function setTourScene(key, force = false) {
  if (!force && activeTourScene === key) return
  activeTourScene = key
  const [imageKey, titleKey, captionKey] = tourScenes[key]
  const copy = messages[language]
  tourStage.dataset.tourActive = key
  tourImage.src = `./assets/screens/${imageKey}-${language}.webp`
  tourImage.alt = copy[titleKey]
  tourCaption.textContent = copy[captionKey]
  document.querySelectorAll('.tour-step').forEach(button => {
    const active = button.dataset.tourScene === key
    button.classList.toggle('is-active', active)
    button.setAttribute('aria-pressed', String(active))
  })
  markImageLoaded(tourImage)
}
document.querySelectorAll('.tour-step').forEach(button => button.addEventListener('click', () => setTourScene(button.dataset.tourScene)))
if ('IntersectionObserver' in window) {
  const tourObserver = new IntersectionObserver(entries => {
    const centered = entries.filter(entry => entry.isIntersecting).sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0]
    if (centered) setTourScene(centered.target.dataset.tourScene)
  }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 })
  document.querySelectorAll('.tour-step').forEach(button => tourObserver.observe(button))
}

function markImageLoaded(image) {
  const shell = image.closest('.image-shell')
  if (!shell) return
  const source = image.src
  image.dataset.loadingSource = source
  const loaded = () => {
    if (image.dataset.loadingSource === source) shell.classList.add('is-loaded')
  }
  shell.classList.remove('is-loaded')
  if (image.complete && image.naturalWidth) loaded()
  else {
    image.addEventListener('load', loaded, { once: true })
    image.addEventListener('error', loaded, { once: true })
  }
}
document.querySelectorAll('.image-shell img').forEach(markImageLoaded)

document.querySelectorAll('.hotspot').forEach(button => button.addEventListener('click', () => {
  const isOpen = button.classList.toggle('is-open')
  button.setAttribute('aria-pressed', String(isOpen))
}))

document.querySelector('#platform-downloads').addEventListener('click', event => {
  const webLink = event.target.closest('[data-platform="web"]')
  if (!webLink) return
  event.preventDefault()
  launchDemo()
  document.querySelector('#demo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
})

const compareWrap = document.querySelector('.compare-wrap')
const compareToggle = document.querySelector('.compare-toggle')
compareToggle.addEventListener('click', () => {
  const active = compareWrap.dataset.mode !== 'elci'
  compareWrap.dataset.mode = active ? 'elci' : 'limited'
  compareToggle.setAttribute('aria-checked', String(active))
})

document.querySelectorAll('[data-light-card]').forEach(card => {
  card.addEventListener('pointermove', event => {
    const bounds = card.getBoundingClientRect()
    card.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`)
    card.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`)
  })
})

const commandButton = document.querySelector('.copy-command')
const commandText = document.querySelector('.install-command code').textContent
const copyFeedback = document.querySelector('.copy-feedback')
commandButton.addEventListener('click', async () => {
  let copied = false
  try {
    await navigator.clipboard.writeText(commandText)
    copied = true
  } catch {
    const field = document.createElement('textarea')
    field.value = commandText
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    try { copied = document.execCommand('copy') } catch { copied = false }
    field.remove()
  }
  copyFeedback.textContent = messages[language][copied ? 'copiedCommand' : 'copyFailed']
  clearTimeout(copyFeedback.timeout)
  copyFeedback.timeout = setTimeout(() => { copyFeedback.textContent = '' }, 2200)
})

let scrollFrame
function updateScrollScene() {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    const progress = Math.min(1, Math.max(0, window.scrollY / (slider.offsetHeight * .72)))
    slider.style.setProperty('--screen-progress', progress)
    const fiber = document.querySelector('.fiber-fill')
    const section = document.querySelector('.feature-tour')
    const bounds = section.getBoundingClientRect()
    const sectionProgress = Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / (bounds.height + window.innerHeight)))
    fiber.style.strokeDasharray = `${sectionProgress} 1`
    scrollFrame = null
  })
}
window.addEventListener('scroll', updateScrollScene, { passive: true })
window.addEventListener('resize', updateScrollScene, { passive: true })
updateScrollScene()

function renderLanguage() {
  const copy = messages[language]
  document.documentElement.lang = language
  document.title = copy.title
  document.querySelector('meta[name="description"]').content = copy.description
  document.querySelectorAll('[data-text]').forEach(el => { el.textContent = copy[el.dataset.text] })
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', copy[el.dataset.label]))
  document.querySelectorAll('[data-alt]').forEach(el => el.setAttribute('alt', copy[el.dataset.alt]))
  languageButton.textContent = language === 'tr' ? 'EN' : 'TR'
  renderDownloads()
  renderPlatform()
  renderTheme()
  demoLabels()
  features.forEach((feature, index) => {
    const title = feature[language][0]
    picker.options[index].textContent = `${ordinal(index)} · ${title}`
  })
  showScene(sceneIndex)
  setTourScene(document.querySelector('.tour-step.is-active')?.dataset.tourScene || 'collections', true)
  if (copyFeedback.textContent) copyFeedback.textContent = copyFeedback.textContent.includes('✓') ? copy.copiedCommand : copy.copyFailed
}

languageButton.addEventListener('click', () => {
  language = language === 'tr' ? 'en' : 'tr'
  try { localStorage.setItem('elci-landing-language', language) } catch { /* Optional preference. */ }
  renderLanguage()
})
function moveSlide(step) {
  showScene(sceneIndex + step)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    slider.querySelector('.screen-button img').animate([
      { opacity: 0.65, transform: `translateX(${step * 16}px)` },
      { opacity: 1, transform: 'translateX(0)' }
    ], { duration: 180, easing: 'ease-out' })
  }
}
slider.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => moveSlide(Number(button.dataset.step)))
})
slider.addEventListener('keydown', event => {
  if (event.target === picker || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  event.preventDefault()
  moveSlide(event.key === 'ArrowRight' ? 1 : -1)
})
const screen = slider.querySelector('.screen-button')
let swipeStart
screen.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null
}, { passive: true })
screen.addEventListener('touchcancel', () => { swipeStart = null })
screen.addEventListener('touchend', event => {
  if (!swipeStart) return
  const dx = event.changedTouches[0].clientX - swipeStart.clientX
  const dy = event.changedTouches[0].clientY - swipeStart.clientY
  swipeStart = null
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return
  event.preventDefault() // A swipe must not also open the image viewer.
  moveSlide(dx < 0 ? 1 : -1)
}, { passive: false })
document.querySelectorAll('.screen-button, .enlarge').forEach(button => button.addEventListener('click', () => {
  if (button.classList.contains('enlarge')) {
    const key = document.querySelector('.tour-stage').dataset.tourActive
    const index = features.findIndex(feature => feature.key === tourScenes[key][0])
    if (index >= 0) showScene(index)
  }
  dialog.showModal()
}))
dialog.querySelector('[data-label="previous"]').addEventListener('click', () => showScene(sceneIndex - 1))
dialog.querySelector('[data-label="next"]').addEventListener('click', () => showScene(sceneIndex + 1))
dialog.querySelector('[data-label="close"]').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showScene(sceneIndex - 1)
  if (event.key === 'ArrowRight') showScene(sceneIndex + 1)
})
renderLanguage()
launchDemo()
