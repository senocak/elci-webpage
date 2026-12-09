// Non-local HTTP origins lack randomUUID; the demo still needs IDs for its in-memory data.
if (typeof crypto.randomUUID !== 'function') {
  crypto.randomUUID = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
  }
}

// Runs before the client reads preferences. The embedded session never uses browser storage.
for (const key of ['localStorage','sessionStorage']) {
  const values = new Map()
  Object.defineProperty(window, key, { value: {
    get length() { return values.size }, key: i => [...values.keys()][i] ?? null,
    getItem: k => values.get(String(k)) ?? null, setItem: (k,v) => values.set(String(k),String(v)),
    removeItem: k => values.delete(String(k)), clear: () => values.clear(),
  } })
}
const options = new URLSearchParams(location.search)
localStorage.setItem('elçi-language', options.get('lang') === 'en' ? 'en' : 'tr')
localStorage.setItem('elçi-theme', options.get('theme') === 'dark' ? 'dark' : 'light')
localStorage.setItem('elci-tour-seen','1')
Object.defineProperty(window,'BroadcastChannel',{value:undefined})
for (const key of ['showOpenFilePicker','showSaveFilePicker','showDirectoryPicker']) Object.defineProperty(window,key,{value:undefined})
