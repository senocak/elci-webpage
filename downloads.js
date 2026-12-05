const repository = 'senocak/elci-webpage'
const releases = `https://github.com/${repository}/releases`
const endpoint = `https://api.github.com/repos/${repository}/releases/latest`

export function initDownloads(getCopy) {
  const status = document.querySelector('#release-status')
  const files = document.querySelector('#release-files')
  const releaseLink = document.querySelector('.release-link')
  let state = 'releaseLoading', tag = '', installers = []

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
