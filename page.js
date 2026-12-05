import { messages } from './translations.js'
import { applicationUrl } from './settings.js'

const scenes = ['request', 'tests', 'environment']
const dialog = document.querySelector('.viewer')
const tabs = [...document.querySelectorAll('.demo-tabs button')]
const languageButton = document.querySelector('.lang')
let sceneIndex = 0
let language = 'tr'
try {
  if (localStorage.getItem('elci-landing-language') === 'en') language = 'en'
} catch { /* Keep the default language if storage is unavailable. */ }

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

function renderLanguage() {
  const copy = messages[language]
  document.documentElement.lang = language
  document.title = copy.title
  document.querySelector('meta[name="description"]').content = copy.description
  document.querySelectorAll('[data-text]').forEach(el => { el.textContent = copy[el.dataset.text] })
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', copy[el.dataset.label]))
  languageButton.textContent = language === 'tr' ? 'EN' : 'TR'
  showScene(sceneIndex)
}

languageButton.addEventListener('click', () => {
  language = language === 'tr' ? 'en' : 'tr'
  try { localStorage.setItem('elci-landing-language', language) } catch { /* Optional preference. */ }
  renderLanguage()
})
tabs.forEach((tab, index) => tab.addEventListener('click', () => showScene(index)))
document.querySelectorAll('[data-launch]').forEach(link => { link.href = applicationUrl })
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
