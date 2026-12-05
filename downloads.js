const repository = 'senocak/elci-webpage'
const releases = `https://github.com/${repository}/releases`
const endpoint = `https://api.github.com/repos/${repository}/releases/latest`
const latestRelease = `${releases}/latest`

export function initDownloads(getCopy) {
  const status = document.querySelector('#release-status')
  const files = document.querySelector('#release-files')
  const releaseLink = document.querySelector('.release-link')
  const platformLinks = document.querySelector('#platform-downloads')
  const primaryDownload = document.querySelector('.primary-download')
  const platform = /windows/i.test(navigator.userAgent) ? 'windows' : /macintosh|mac os x/i.test(navigator.userAgent) ? 'macos' : 'other'
  let state = 'releaseLoading', tag = '', installers = []

  function platformCard(title, detail, href, action, platform) {
    const link = document.createElement('a')
    link.className = 'platform-card'
    link.href = href
    link.dataset.platform = platform
    if (platform !== 'web') {
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
    }
    const heading = document.createElement('strong')
    heading.textContent = title
    const description = document.createElement('small')
    description.textContent = detail
    const callToAction = document.createElement('span')
    callToAction.textContent = action
    link.append(heading, description, callToAction)
    return link
  }

  function render() {
    const copy = getCopy()
    status.hidden = false
    status.textContent = tag ? `${copy.releaseVersion}: ${tag}${state === 'assetsMissing' ? ` · ${copy.assetsMissing}` : ''}` : copy[state]
    files.replaceChildren()
    files.hidden = installers.length === 0
    for (const asset of installers) {
      const li = document.createElement('li')
      const link = document.createElement('a')
      link.href = asset.browser_download_url
      const platform = document.createElement('strong')
      platform.textContent = /\.dmg$/i.test(asset.name) ? 'macOS' : /\.(exe|msi)$/i.test(asset.name) ? 'Windows' : 'Linux'
      const filename = document.createElement('span')
      filename.textContent = asset.name
      const arrow = document.createElement('span')
      arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↓'
      link.append(platform, filename, arrow); li.append(link); files.append(li)
    }
    releaseLink.href = state === 'releaseMissing' ? releases : `${releases}/latest`
    releaseLink.firstElementChild.textContent = state === 'releaseMissing' ? copy.allReleases : copy.latestRelease
    const macAsset = installers.find(asset => /\.dmg$/i.test(asset.name))
    const windowsAsset = installers.find(asset => /\.(exe|msi)$/i.test(asset.name))
    primaryDownload.href = (platform === 'macos' ? macAsset?.browser_download_url : platform === 'windows' ? windowsAsset?.browser_download_url : null) || '#indir'
    platformLinks.replaceChildren(
      platformCard(copy.macCard, macAsset?.name || copy.latestRelease, macAsset?.browser_download_url || latestRelease, copy.downloadNav, 'macos'),
      platformCard(copy.windowsCard, windowsAsset?.name || copy.latestRelease, windowsAsset?.browser_download_url || latestRelease, copy.downloadNav, 'windows'),
      platformCard(copy.webCard, copy.sandboxTitle, '#demo', copy.launch, 'web')
    )
  }

  async function load() {
    try {
      const response = await fetch(endpoint, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10000) })
      if (response.status === 404) { state = 'releaseMissing'; return }
      if (!response.ok) throw Error('Release unavailable')
      const release = await response.json()
      if (!release.tag_name || !Array.isArray(release.assets)) throw Error('Invalid release')
      installers = release.assets.filter(asset => asset.state === 'uploaded' && /\.(dmg|msi|exe|AppImage|deb|rpm)$/i.test(asset.name) && asset.browser_download_url?.startsWith(`${releases}/download/`))
      tag = release.tag_name
      state = installers.length ? 'releaseVersion' : 'assetsMissing'
    } catch { state = 'releaseError' }
    finally { render() }
  }
  load()
  return render
}

export function initCalmDownloads(getCopy) {
  const status = document.querySelector('#release-status')
  const releaseLink = document.querySelector('.calm-release-link')
  const platform = /windows/i.test(navigator.userAgent)
    ? 'windows'
    : /macintosh|mac os x/i.test(navigator.userAgent) ? 'macos' : 'web'
  let state = 'releaseLoading'
  let tag = ''
  let installers = []

  document.querySelectorAll('[data-download-card]').forEach(card => {
    const recommended = card.dataset.downloadCard === platform
    card.querySelector('[data-recommended]').hidden = !recommended
  })

  function sizeLabel(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return ''
    const megabytes = bytes / 1024 / 1024
    return `${new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 }).format(megabytes)} MB`
  }

  function render() {
    const copy = getCopy()
    status.textContent = state === 'releaseVersion' ? `${copy.releaseVersion} ${tag}` : copy[state]
    releaseLink.href = `${releases}`

    for (const [platformName, selector] of [['macos', /\.dmg$/i], ['windows', /\.(exe|msi)$/i]]) {
      const card = document.querySelector(`[data-download-card="${platformName}"]`)
      const meta = card.querySelector('[data-release-meta]')
      const link = card.querySelector('[data-download-link]')
      const asset = installers.find(item => selector.test(item.name))
      link.href = asset?.browser_download_url || latestRelease
      meta.textContent = asset && tag
        ? copy.releaseInfo.replace('{version}', tag).replace('{size}', sizeLabel(asset.size) || copy.sizeUnavailable)
        : copy[state === 'releaseLoading' ? 'releaseLoading' : state === 'releaseError' || state === 'releaseMissing' ? state : 'assetsMissing']
    }
  }

  async function load() {
    try {
      const response = await fetch(endpoint, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10000) })
      if (response.status === 404) { state = 'releaseMissing'; return }
      if (!response.ok) throw Error('Release unavailable')
      const release = await response.json()
      if (!release.tag_name || !Array.isArray(release.assets)) throw Error('Invalid release')
      installers = release.assets.filter(asset => asset.state === 'uploaded' && /\.(dmg|msi|exe|AppImage|deb|rpm)$/i.test(asset.name) && asset.browser_download_url?.startsWith(`${releases}/download/`))
      tag = release.tag_name
      state = installers.length ? 'releaseVersion' : 'assetsMissing'
    } catch {
      state = 'releaseError'
    } finally {
      render()
    }
  }

  render()
  load()
  return render
}
