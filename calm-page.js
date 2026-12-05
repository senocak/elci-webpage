import { initCalmDownloads } from './downloads.js'
import { screenshots } from './src/data/screenshots.js'
import { calmMessages } from './translations.js'
import { demoPage } from './settings.js'

const languageKey = 'elci-landing-language'
const themeKey = 'elci-landing-theme'
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const carousel = document.querySelector('[data-carousel]')
const tabs = document.querySelector('.calm-tabs')
const currentImage = document.querySelector('.calm-current-image')
const currentPanel = document.querySelector('.calm-current')
const lightbox = document.querySelector('[data-lightbox]')
const lightboxImage = lightbox.querySelector('[data-lightbox-image]')
const lightboxCaption = lightbox.querySelector('[data-lightbox-caption]')
const lightboxTrigger = document.querySelector('[data-lightbox-trigger]')
const demoStage = document.querySelector('[data-demo-stage]')
const demoStatus = document.querySelector('[data-demo-status]')
const demoSkeleton = document.querySelector('[data-demo-skeleton]')
const demoLock = document.querySelector('[data-demo-unlock]')
const demoWrap = document.querySelector('[data-demo-wrap]')
const expandButton = document.querySelector('[data-demo-expand]')

let language = 'tr'
let theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
let slideIndex = 0
let frame = null
let demoTimer
let autoplayTimer
let swipeStart = null
let suppressLightboxClick = false
let expanded = false
const pauseReasons = new Set()

try {
  if (localStorage.getItem(languageKey) === 'en') language = 'en'
} catch { /* Preferences still work for this page view when storage is unavailable. */ }

function copy() {
  return calmMessages[language]
}

function renderThemeControls() {
  const label = copy()[theme === 'dark' ? 'switchToLight' : 'switchToDark']
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.setAttribute('aria-label', label)
    button.setAttribute('aria-pressed', String(theme === 'dark'))
    button.title = label
    const text = button.querySelector('[data-theme-label]')
    if (text) text.textContent = label
  })
}

function setTheme(nextTheme, persist = true) {
  theme = nextTheme === 'dark' ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  if (persist) {
    try { localStorage.setItem(themeKey, theme) } catch { /* The choice still applies in this tab. */ }
  }
  renderThemeControls()
  sendDemoPreferences()
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--page').trim()
}

function demoURL() {
  const url = new URL(demoPage, document.baseURI)
  url.search = new URLSearchParams({ lang: language, theme })
  return url.href
}

function setDemoStatus(key) {
  demoStatus.hidden = !key
  demoStatus.textContent = key ? copy()[key] : ''
}

function sendDemoPreferences() {
  frame?.contentWindow?.postMessage({ type: 'elci-demo:preferences', lang: language, theme }, '*')
}

function startDemo(reset = false) {
  if (frame) {
    if (!reset) return
    frame.src = demoURL()
    demoSkeleton.hidden = false
    setDemoStatus('loading')
    clearTimeout(demoTimer)
    demoTimer = setTimeout(() => setDemoStatus('demoError'), 20000)
    return
  }

  frame = document.createElement('iframe')
  frame.title = copy().iframeTitle
  frame.setAttribute('sandbox', 'allow-scripts allow-downloads')
  frame.src = demoURL()
  frame.addEventListener('load', () => {
    demoSkeleton.hidden = true
    sendDemoPreferences()
  })
  frame.addEventListener('error', () => {
    demoSkeleton.hidden = true
    clearTimeout(demoTimer)
    setDemoStatus('demoError')
  })
  demoStage.replaceChildren(frame)
  demoSkeleton.hidden = false
  setDemoStatus('loading')
  demoTimer = setTimeout(() => setDemoStatus('demoError'), 20000)
}

window.addEventListener('message', event => {
  if (!frame || event.source !== frame.contentWindow || event.data?.type !== 'elci-demo:ready') return
  clearTimeout(demoTimer)
  setDemoStatus(null)
  sendDemoPreferences()
})

function activateDemo() {
  startDemo()
  demoLock.hidden = true
}

document.querySelectorAll('[data-demo-link]').forEach(link => {
  link.addEventListener('click', activateDemo)
})

demoLock.addEventListener('click', () => {
  activateDemo()
  frame?.focus()
})

document.querySelector('[data-demo-reset]').addEventListener('click', () => {
  startDemo(true)
  demoLock.hidden = true
})

expandButton.addEventListener('click', () => {
  expanded = !expanded
  demoWrap.classList.toggle('is-expanded', expanded)
  expandButton.setAttribute('aria-pressed', String(expanded))
  renderCopy()
})

document.querySelector('[data-demo-newtab]').addEventListener('click', event => {
  event.currentTarget.href = demoURL()
})

if ('IntersectionObserver' in window) {
  const demoObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      startDemo()
      demoObserver.disconnect()
    }
  }, { rootMargin: '240px 0px' })
  demoObserver.observe(document.querySelector('#live-demo'))
} else {
  startDemo()
}

function setImage(image, path, alt) {
  const src = path.replace('-tr.webp', `-${language}.webp`)
  const shell = image.closest('.calm-picture-shell, .calm-tab')
  if (shell) shell.classList.remove('is-loaded', 'is-error')
  image.alt = alt
  image.onload = () => shell?.classList.add('is-loaded')
  image.onerror = () => shell?.classList.add('is-error')
  if (image.getAttribute('src') === src) {
    if (image.complete && image.naturalWidth) shell?.classList.add('is-loaded')
    else if (image.complete) shell?.classList.add('is-error')
    return
  }
  image.src = src
}

function slideLabel(template, title) {
  return template.replace('{title}', title)
}

function renderSlide(index, restartTimer = true) {
  const slides = screenshots
  const previousIndex = slideIndex
  slideIndex = (index + slides.length) % slides.length
  const changed = slideIndex !== previousIndex
  const current = slides[slideIndex]
  const currentCopy = current[language]

  currentPanel.style.backgroundColor = current.pastelBg
  setImage(currentImage, current.image, `${currentCopy.title}. ${currentCopy.description}`)
  if (changed && !reduceMotion.matches) {
    currentPanel.classList.remove('is-changing')
    void currentPanel.offsetWidth
    currentPanel.classList.add('is-changing')
  }
  lightboxTrigger.setAttribute('aria-label', slideLabel(copy().viewScreenshot, currentCopy.title))
  document.querySelector('.calm-slide-title').textContent = currentCopy.title
  document.querySelector('.calm-slide-caption').textContent = currentCopy.description
  document.querySelector('[data-slide-position]').textContent = copy().slidePosition
    .replace('{current}', String(slideIndex + 1).padStart(2, '0'))
    .replace('{total}', String(slides.length).padStart(2, '0'))

  tabs.querySelectorAll('[role="tab"]').forEach((tab, tabIndex) => {
    const active = tabIndex === slideIndex
    tab.setAttribute('aria-selected', String(active))
    tab.tabIndex = active ? 0 : -1
    tab.setAttribute('aria-label', slideLabel(copy().selectSlide, slides[tabIndex][language].title))
    tab.querySelector('span').textContent = slides[tabIndex][language].tabLabel
  })
  if (lightbox.open) {
    setImage(lightboxImage, current.image, `${currentCopy.title}. ${currentCopy.description}`)
    lightboxCaption.textContent = currentCopy.title
  }
  const activeTab = tabs.querySelector('[aria-selected="true"]')
  activeTab?.classList.add('is-progress-reset')
  if (activeTab) void activeTab.offsetWidth
  activeTab?.classList.remove('is-progress-reset')
  if (activeTab) {
    tabs.scrollTo({
      left: activeTab.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2,
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    })
  }

  if (restartTimer) scheduleAutoplay()
}

function buildTabs() {
  tabs.replaceChildren(...screenshots.map((slide, index) => {
    const tab = document.createElement('button')
    const image = document.createElement('img')
    const label = document.createElement('span')
    const progress = document.createElement('i')
    tab.className = 'calm-tab'
    tab.type = 'button'
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-controls', 'slide-panel')
    tab.setAttribute('aria-selected', 'false')
    tab.tabIndex = -1
    image.className = 'calm-tab-image'
    image.width = 176
    image.height = 110
    image.loading = 'lazy'
    image.alt = ''
    image.setAttribute('aria-hidden', 'true')
    label.textContent = slide[language].tabLabel
    progress.setAttribute('aria-hidden', 'true')
    tab.append(image, label, progress)
    setImage(image, slide.image, '')
    tab.setAttribute('aria-label', slideLabel(copy().selectSlide, slide[language].title))
    tab.addEventListener('click', () => renderSlide(index))
    return tab
  }))
}

function scheduleAutoplay() {
  clearTimeout(autoplayTimer)
  if (reduceMotion.matches || pauseReasons.size) return
  autoplayTimer = setTimeout(() => renderSlide(slideIndex + 1), 7000)
}

function pauseAutoplay(reason) {
  pauseReasons.add(reason)
  clearTimeout(autoplayTimer)
  tabs.classList.add('is-paused')
}

function resumeAutoplay(reason) {
  pauseReasons.delete(reason)
  if (pauseReasons.size) return
  tabs.classList.remove('is-paused')
  scheduleAutoplay()
}

carousel.addEventListener('mouseenter', () => pauseAutoplay('pointer'))
carousel.addEventListener('mouseleave', () => resumeAutoplay('pointer'))
carousel.addEventListener('focusin', () => pauseAutoplay('focus'))
carousel.addEventListener('focusout', event => {
  if (!carousel.contains(event.relatedTarget)) resumeAutoplay('focus')
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseAutoplay('visibility')
  else resumeAutoplay('visibility')
})
reduceMotion.addEventListener?.('change', () => {
  if (reduceMotion.matches) clearTimeout(autoplayTimer)
  else scheduleAutoplay()
})

carousel.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => renderSlide(slideIndex + Number(button.dataset.step)))
})

carousel.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  if (event.target.closest('[role="tablist"]')) return
  if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return
  event.preventDefault()
  renderSlide(slideIndex + (event.key === 'ArrowRight' ? 1 : -1))
})

tabs.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const targetIndex = event.key === 'Home' ? 0 : event.key === 'End'
    ? screenshots.length - 1
    : (slideIndex + (event.key === 'ArrowRight' ? 1 : -1) + screenshots.length) % screenshots.length
  renderSlide(targetIndex)
  tabs.querySelector('[aria-selected="true"]')?.focus()
})

const carouselStage = document.querySelector('[data-carousel-stage]')
carouselStage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') {
    swipeStart = { x: event.clientX, y: event.clientY }
    pauseAutoplay('touch')
  }
})
carouselStage.addEventListener('pointerup', event => {
  if (!swipeStart) return
  const dx = event.clientX - swipeStart.x
  const dy = event.clientY - swipeStart.y
  swipeStart = null
  if (Math.abs(dx) >= 45 && Math.abs(dx) >= Math.abs(dy) * 1.4) {
    suppressLightboxClick = true
    renderSlide(slideIndex + (dx < 0 ? 1 : -1))
    setTimeout(() => { suppressLightboxClick = false }, 0)
  }
  resumeAutoplay('touch')
})
carouselStage.addEventListener('pointercancel', () => {
  swipeStart = null
  suppressLightboxClick = false
  resumeAutoplay('touch')
})

lightboxTrigger.addEventListener('click', () => {
  if (suppressLightboxClick) return
  const active = screenshots[slideIndex]
  const activeCopy = active[language]
  setImage(lightboxImage, active.image, `${activeCopy.title}. ${activeCopy.description}`)
  lightboxCaption.textContent = activeCopy.title
  pauseAutoplay('lightbox')
  lightbox.showModal()
})
lightbox.querySelector('[data-lightbox-close]').addEventListener('click', () => lightbox.close())
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close()
})
lightbox.addEventListener('close', () => {
  lightboxTrigger.focus()
  resumeAutoplay('lightbox')
})

document.querySelectorAll('[data-copy-command]').forEach(button => {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copyCommand)
      button.dataset.copyState = 'copied'
    } catch {
      button.dataset.copyState = 'failed'
    }
    button.querySelector('[data-copy]').textContent = copy()[button.dataset.copyState === 'copied' ? 'copiedCommand' : 'copyFailed']
    clearTimeout(button.copyTimer)
    button.copyTimer = setTimeout(() => {
      button.dataset.copyState = ''
      button.querySelector('[data-copy]').textContent = copy().copyCommand
    }, 1800)
  })
})

function renderCopy() {
  const selectedCopy = copy()
  document.documentElement.lang = language
  document.title = selectedCopy.title
  document.querySelector('meta[name="description"]').content = selectedCopy.description
  document.querySelectorAll('[data-copy]').forEach(element => {
    const commandButton = element.closest('[data-copy-command]')
    const value = commandButton?.dataset.copyState === 'copied'
      ? selectedCopy.copiedCommand
      : commandButton?.dataset.copyState === 'failed'
        ? selectedCopy.copyFailed
        : selectedCopy[element.dataset.copy]
    if (typeof value === 'string') element.textContent = value
  })
  document.querySelectorAll('[data-copy-aria]').forEach(element => {
    const label = selectedCopy[element.dataset.copyAria]
    element.setAttribute('aria-label', label)
    if (element.hasAttribute('title')) element.title = label
  })
  document.querySelectorAll('[data-locale]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.locale === language))
  })
  renderThemeControls()
  document.querySelectorAll('[data-copy-command]').forEach(button => {
    button.setAttribute('aria-label', `${selectedCopy.copyCommandLabel}: ${button.dataset.copyCommand}`)
  })
  document.querySelector('[data-demo-newtab]').href = demoURL()
  expandButton.setAttribute('aria-label', expanded ? selectedCopy.collapse : selectedCopy.expand)
  expandButton.title = expanded ? selectedCopy.collapse : selectedCopy.expand
  expandButton.querySelector('[data-copy]').textContent = expanded ? selectedCopy.collapse : selectedCopy.expand
  if (frame) frame.title = selectedCopy.iframeTitle
  if (!demoStatus.hidden && demoStatus.textContent) {
    const statusKey = demoStatus.textContent.includes('…') ? 'loading' : 'demoError'
    setDemoStatus(statusKey)
  }
  buildTabs()
  renderSlide(slideIndex, false)
  renderDownloads()
  scheduleAutoplay()
  sendDemoPreferences()
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--page').trim()
}

document.querySelectorAll('[data-locale]').forEach(button => {
  button.addEventListener('click', () => {
    language = button.dataset.locale
    try { localStorage.setItem(languageKey, language) } catch { /* The choice still applies in this tab. */ }
    renderCopy()
  })
})

document.querySelectorAll('[data-theme-toggle]').forEach(button => {
  button.addEventListener('click', () => setTheme(theme === 'dark' ? 'light' : 'dark'))
})

window.addEventListener('storage', event => {
  if (event.key === languageKey && (event.newValue === 'en' || event.newValue === 'tr')) {
    language = event.newValue
    renderCopy()
  }
  if (event.key === themeKey && (event.newValue === 'dark' || event.newValue === 'light')) {
    setTheme(event.newValue, false)
  }
})

const renderDownloads = initCalmDownloads(() => copy())
buildTabs()
renderSlide(slideIndex, false)
renderCopy()
scheduleAutoplay()