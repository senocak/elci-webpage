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
const systemTheme = matchMedia('(prefers-color-scheme: dark)')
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

function showScene(index) {
  sceneIndex = (index + features.length) % features.length
  const feature = features[sceneIndex]
  const [title, caption, details] = feature[language]
  picker.selectedIndex = sceneIndex
  document.querySelector('.feature-description h1').textContent = title
  document.querySelector('.feature-description p').textContent = details
  const number = ordinal(sceneIndex)
  document.querySelector('.slide-count').textContent = `${number} / ${features.length}`
  document.querySelectorAll('.screen-button img, .viewer img').forEach(image => {
    image.src = `./assets/screens/${feature.key}-${language}.webp`
    image.alt = caption
  })
  document.querySelector('#viewer-title').textContent = title
}

function renderTheme() {
  const theme = preferredTheme === 'light' || preferredTheme === 'dark'
    ? preferredTheme : (systemTheme.matches ? 'dark' : 'light')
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
systemTheme.addEventListener('change', renderTheme)
window.addEventListener('storage', event => {
  if (event.key === themeKey || event.key === null) {
    preferredTheme = event.newValue
    renderTheme()
  }
})

const renderDownloads = initDownloads(() => messages[language])

function renderLanguage() {
  const copy = messages[language]
  document.documentElement.lang = language
  document.title = copy.title
  document.querySelector('meta[name="description"]').content = copy.description
  document.querySelectorAll('[data-text]').forEach(el => { el.textContent = copy[el.dataset.text] })
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', copy[el.dataset.label]))
  languageButton.textContent = language === 'tr' ? 'EN' : 'TR'
  renderDownloads()
  renderTheme()
  demoLabels()
  features.forEach((feature, index) => {
    const title = feature[language][0]
    picker.options[index].textContent = `${ordinal(index)} · ${title}`
  })
  showScene(sceneIndex)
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
document.querySelectorAll('.screen-button, .enlarge').forEach(button => button.addEventListener('click', () => dialog.showModal()))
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
