import { initDownloads } from './downloads.js'
import { messages } from './translations.js'
import { demoPage } from './settings.js'

const scenes = ['request', 'tests', 'environment']
const dialog = document.querySelector('.viewer')
const tabs = [...document.querySelectorAll('.demo-tabs button')]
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
  startButton.textContent = messages[language][frame ? 'sandboxReset' : 'sandboxStart']
  if (frame) frame.title = messages[language].sandboxFrame
  status.hidden = !statusKey
  status.textContent = statusKey ? messages[language][statusKey] : ''
}
function demoPreferences() {
  frame?.contentWindow?.postMessage({type:'elci-demo:preferences',lang:language,theme:document.documentElement.dataset.theme}, '*')
}
function launchDemo(reset = false) {
  if (frame && !reset) return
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
startButton.addEventListener('click',()=>launchDemo(true))

function showScene(index) {
  sceneIndex = (index + scenes.length) % scenes.length
  const key = scenes[sceneIndex]
  const copy = messages[language]
  const number = String(sceneIndex + 1).padStart(2, '0')
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === sceneIndex)))
  document.querySelectorAll('.screen-button img, .viewer img').forEach(image => {
    image.src = `./assets/screens/${key}-${language}.webp`
    image.alt = copy[`${key}Alt`]
  })
  document.querySelector('.fig-id').textContent = `FIG. ${number}`
  document.querySelector('.board-index').textContent = `${number} : 03`
  document.querySelector('[data-caption]').textContent = copy[`${key}Caption`]
  document.querySelector('#viewer-title').textContent = copy[key]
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
  showScene(sceneIndex)
}

languageButton.addEventListener('click', () => {
  language = language === 'tr' ? 'en' : 'tr'
  try { localStorage.setItem('elci-landing-language', language) } catch { /* Optional preference. */ }
  renderLanguage()
})
tabs.forEach((tab, index) => tab.addEventListener('click', () => showScene(index)))
document.querySelectorAll('[data-launch], a[href="#demo"]').forEach(link => link.addEventListener('click', event => {
  if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) launchDemo()
}))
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
