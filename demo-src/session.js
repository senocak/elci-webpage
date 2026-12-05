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
