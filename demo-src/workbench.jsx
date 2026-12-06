import 'fake-indexeddb/auto'
import React from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import { AppShell } from '@/components/layout/AppShell'
import { ToastRegion } from '@/components/layout/ToastRegion'
import { TooltipProvider } from '@/components/ui/tooltip'
import { db } from '@/db/database'
import { createCollection, createFolder, createRequest, createEnvironment, createEnvVariable } from '@/types/models'
import { getHttpProtocol } from '@/protocols/http/execute'
import { useRequestStore } from '@/store/useRequestStore'
import { useEnvironmentStore } from '@/store/useEnvironmentStore'
import { useLanguageStore } from '@/store/useLanguageStore'
import { useThemeStore } from '@/store/useThemeStore'

const en = localStorage.getItem('elçi-language') === 'en'
const host = 'https://dispatch.example'
const deliveries = new Map([['ELC-018',{id:'ELC-018',status:'delivered',route:{from:'Istanbul',to:'Izmir'}}]])
let nextId = 19
// Demo HTTP requests are handled in this frame, including edits and test runs.
window.fetch = async (input, init = {}) => {
  const req = new Request(input,init), url = new URL(req.url)
  const json = (data,status=200) => Response.json(data,{status, headers:{'x-elci-demo':'local'}})
  if (url.origin !== host) throw new Error(en ? 'Use https://dispatch.example in this local demo.' : 'Yerel demoda https://dispatch.example adresini kullanın.')
  const [,v,resource,id,...extra] = url.pathname.split('/')
  if (v !== 'v1' || resource !== 'deliveries' || extra.length) return json({error:'Unknown demo endpoint'},404)
  if (id && !deliveries.has(id)) return json({error:'Delivery not found',id},404)
  if (req.method === 'GET') return json(id ? deliveries.get(id) : [...deliveries.values()].filter(x=>!url.searchParams.has('status')||x.status===url.searchParams.get('status')))
  if (req.method === 'DELETE' && id) {deliveries.delete(id);return new Response(null,{status:204})}
  if ((req.method==='POST' && !id) || (req.method==='PATCH' && id)) {
    let fields; try { fields=await req.json() } catch { return json({error:'Invalid JSON'},400) }
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return json({error:'Expected a JSON object'},400)
    const key=id??`ELC-${String(nextId++).padStart(3,'0')}`
    const delivery={status:'accepted',...deliveries.get(key),...fields,id:key};deliveries.set(key,delivery);return json(delivery,id?200:201)
  }
  return json({error:'Method not allowed'},405)
}

async function start() {
  useLanguageStore.getState().init();useThemeStore.getState().init();getHttpProtocol()
  const collection=createCollection({name:'Dispatch API'}), folder=createFolder({collectionId:collection.id,name:en?'Deliveries':'Teslimatlar'})
  const make=(name,method,suffix='',data)=>createRequest({name,method,collectionId:collection.id,folderId:folder.id,url:'{{base_url}}/v1/deliveries'+suffix,
    ...(data?{body:{type:'json',content:JSON.stringify(data,null,2)}}:{})})
  const first=make(en?'Track a delivery':'Teslimatı takip et','GET','/ELC-018')
  first.postRequestScript=`pm.test('HTTP 200', () => pm.expect(pm.response.code).to.equal(200));\npm.test('Delivery ID', () => pm.expect(pm.response.json().id).to.equal('ELC-018'));`
  const examples=[first,make(en?'List deliveries':'Teslimatları listele','GET'),make(en?'Create delivery':'Teslimat oluştur','POST','',{route:{from:'Ankara',to:'Izmir'}}),make(en?'Change status':'Durumu değiştir','PATCH','/ELC-018',{status:'in_transit'}),make(en?'Delete delivery':'Teslimatı sil','DELETE','/ELC-018')]
  await db.collections.put(collection);await db.folders.put(folder);await db.requests.bulkPut(examples)
  const environment=createEnvironment({name:'Sandbox',variables:[createEnvVariable({key:'base_url',value:host})]});await db.environments.put(environment);useEnvironmentStore.getState().setActiveEnvironment(environment.id)
  const store=useRequestStore.getState();await store.openRequest(first.id);store.setComposerTab('params')
  createRoot(document.getElementById('root')).render(<TooltipProvider><div className="h-full overflow-clip"><AppShell/><ToastRegion/></div></TooltipProvider>)
  if (parent !== window) parent.postMessage({type:'elci-demo:ready'},'*')
}
window.addEventListener('message',e=>{
  if(e.source!==parent || parent===window || e.data?.type!=='elci-demo:preferences')return
  if(['tr','en'].includes(e.data.lang))useLanguageStore.getState().setLanguage(e.data.lang)
  if(['light','dark'].includes(e.data.theme)&&useThemeStore.getState().theme!==e.data.theme)useThemeStore.getState().setTheme(e.data.theme)
})
start().catch(()=>{document.getElementById('root').textContent=en?'The demo could not start. Reload to retry.':'Demo başlatılamadı. Yeniden denemek için sayfayı yenileyin.'})
