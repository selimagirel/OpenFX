import {finishes,signature,swatches} from './finishes.js'
import {firstGun} from './guns.js'
import {imgs,paint} from './fieldkit.js'
import {tint} from './tones.js'
import {extent,drawLayout,layerFiles} from './layers.js'
import {classicColors,screen,screens,firstScreen,screenState,act,hints} from './screens.js'
import {firstPanel} from './panels.js'
import {themes,scheme,roles} from './gui.js'
import {widgets} from './hud.js'
import {hud} from './ui.js'
import {phaseAt} from './motion.js'
import { scene, contactFrame } from './performance.js'
let character = true
import { library, render } from './effects.js'
import { zipSync, strToU8 } from './fflate.js'
const $ = (id) => document.getElementById(id),
  make = (tag) => document.createElement(tag)

let id = location.hash==="#armory"?firstGun:location.hash==="#hero"?firstScreen+21:location.hash==="#forge"?firstScreen+15:location.hash==="#satchel"?firstScreen+11:firstScreen,
  index = 0,
  playing = true,
  loop = true,
  zoom = 1,
  bg = 0,
  frames = [],
  last = 0,
  toast
const defaults = (i) => ({
  ...(i>=firstScreen&&i<firstGun?{game:screenState(),finish:signature[i-firstScreen],title:'DUSKWARD'}:{}),
  ...(i>=firstPanel&&i<firstGun?{focus:3,health:80,charge:60,xp:54,level:12,reflect:true}:{}),
  theme:i>=20&&i<63?'Gilded Navy':undefined,
  materials:i>=20&&i<63?scheme('Gilded Navy'):undefined,
  mode: (i>=firstPanel||i>=42&&i<63)?0:undefined,
  amount:widgets[i-42]?.[7],
  label:hud[i-20]?.[4],
  tone:'color',
  scale: 1,
  timing: 1,
  fps:i>=firstGun?24:i>=firstScreen?12:i>=63?18:24,
  res: i>=63?64:128,
  count:i===81?1:i>=firstPanel?24:i>=20?36:28,
  seed: 1,
  glow: .55,
  density: .55,
  colors: [...library[i].colors],
  flip: false,
  palette: 0,
})
let settings = library.map((_, i) => defaults(i))
try {
  const data = JSON.parse(localStorage.getItem('openfx-1'))
  // Insert new screens before guns without changing old weapon or palette selections.
  if(Array.isArray(data)&&[108,110,118].includes(data.length)){
    const count=library.length-data.length,start=firstGun-count
    for(const item of data)if(item?.palette>start)item.palette+=count
    data.splice(start,0,...Array(count).fill(null))
  }
  if(Array.isArray(data))for(let i=firstScreen;i<firstGun;i++){
    const old=data[i]
    if(old&&!old.palette)old.colors=finishes[old.finish]?swatches(old.finish).slice(0,6):old.finish==="Classic"?classicColors(i-firstScreen):defaults(i).colors
  }
  const prefs=data?.[firstScreen+7]?.game
  if(prefs){
    prefs.binding=-1
    prefs.open=false
    if(prefs.values.length===6)prefs.values.push(0,0,0,65,1,1)
  }
  if (Array.isArray(data)) settings = settings.map((base,i) => ({
    ...base,...data[i],palette:data[i]?.palette===data.length+1 ? library.length+1 : data[i]?.palette || 0
  }))
} catch {}
let s = settings[id]
function options(el, arr, suffix = '') {
  el.innerHTML = arr.map((v) => '<option value="' + v + '">' + v + suffix + '</option>').join('')
}
options($('res'), [32, 64, 96, 128, 192, 256], ' px')
options($('fps'), [8, 12, 16, 18, 20, 24, 30, 48, 60], ' FPS')
options($('palette'), ['Original', ...library.map((e) => e.name), 'Custom'])
const sliders = [
  ['scale', 'Attack size', 40, 100],
  ['timing', 'Windup', 55, 175],
  ['count', 'Frames', 12, 48],
  ['glow', 'Glow', 0, 200],
  ['density', 'Particles', 0, 200],
]
for (const [key, title, min, max] of sliders) {
  $('ranges').insertAdjacentHTML(
    'beforeend',
    '<label class="range">' +
      title +
      '<span id="' +
      key +
      'V"></span><input type="range" id="' +
      key +
      '" min="' +
      min +
      '" max="' +
      max +
      '"></label>',
  )
}
function draw(el, i, t, state) {
  if(i>=firstGun && el.parentElement?.classList.contains('firearm')){
    const item=imgs[i-firstGun]
    el.width=Math.max(44,item.w+10)
    el.height=Math.max(32,item.h+6)
    const ctx=el.getContext('2d')
    if(state.flip){ctx.translate(el.width,0);ctx.scale(-1,1)}
    paint(ctx,item,Math.floor((el.width-item.w)/2),Math.floor((el.height-item.h)/2))
    tint(el,state.tone)
    return
  }
  if(i>=firstPanel){
    el.layout=drawLayout(el,i,t,state)
    tint(el,state.tone)
    return
  }
  const src = make('canvas')
  src.width = src.height = el.width
  const phase = i>=20?t:phaseAt(i,t,state)
  render(src, i, phase, state)
  const c = el.getContext('2d')
  c.clearRect(0, 0, el.width, el.height)
  c.save()
  if (state.flip) {
    c.translate(el.width, 0)
    c.scale(-1, 1)
  }
  const pad = i<10 ? 0 : Math.round(el.width*(1-state.scale)/2)
  c.imageSmoothingEnabled = false
  c.drawImage(src, pad, pad, el.width-2*pad, el.height-2*pad)
  c.restore()
  if(!state.rehearsal)tint(el,state.tone)
}
const cards = library.map((e, i) => {
  const el = make('button'),
    a = make('canvas')
  a.width = a.height = 96
  el.append(a, e.name)
  if(i>=firstGun){el.classList.add('firearm');$('cards').insertBefore(el,$('cards').children[i-firstGun])}
  else $('cards').append(el)
  draw(a, i, e.peak ** (1/settings[i].timing), settings[i])
  el.onclick = () => {
    id = i
    s = settings[i]
    init()
  }
  return el
})
function fill(el) {
  el.style.setProperty('--at', ((el.value - el.min) / (el.max - el.min)) * 100 + '%')
}
const rehearsal=make('canvas')
rehearsal.width=rehearsal.height=128
function show(i) {
  index = i
  const v = $('view'),
    c = v.getContext('2d')
  c.clearRect(0, 0, v.width, v.height)
  if(character && id>=10 && id<20) {
    const time=i/(frames.length-1)
    // Match the character grid. Export dimensions only affect the FX view.
    draw(rehearsal,id,time,{...s,rehearsal:true})
    scene(v,rehearsal,id,time,s)
    tint(v,s.tone)
  }
  else c.drawImage(frames[i], 0, 0)
  $('seek').value = i
  fill($('seek'))
  $('counter').textContent = String(i + 1).padStart(2, '0') + ' / ' + frames.length
  const strip = $('strip')
  strip.querySelector('.active')?.classList.remove('active')
  strip.children[i].classList.add('active')
}
function pause(value) {
  playing = !value
  last = performance.now()
  $('play').innerHTML = '<i data-lucide="' + (playing ? 'pause' : 'play') + '"></i>'
  lucide.createIcons()
}
function dimensions() {
  const n = Math.ceil(Math.sqrt(s.count))
  if(id>=firstPanel){
    const [w,h]=extent(id,s)
    $('sub').textContent=library[id].type+' / '+w+' × '+h+' px / '+(id===81?'32 borders · 8 px insets':(s.count/s.fps).toFixed(2)+' s')
    if($('format').selectedIndex>=3){
      $('dims').textContent=w+' × '+h+' px · Separate PNGs + layers.json · '+($('format').selectedIndex===3?'current frame':s.count+' frames')
      return
    }
    $('dims').textContent=($('format').selectedIndex===0?w*n+' × '+h*Math.ceil(s.count/n):w+' × '+h)+' px'+($('format').selectedIndex===2?'':id>=firstGun?' · Muzzle anchor included':id===81?' · 32 borders + guides':' · Slot coordinates included')
    return
  }
  $('dims').textContent =
    $('format').selectedIndex === 0
      ? n * s.res + ' × ' + Math.ceil(s.count / n) * s.res + ' px · ' + n + ' columns'
      : ($('format').selectedIndex === 1 ? s.count + ' frames' : '1 frame') + ' · ' + s.res + ' px'
  $('sub').textContent =
    library[id].type + '  /  ' + s.res + ' × ' + s.res + '  /  ' + (s.count / s.fps).toFixed(2) + ' s'
}
function resizeStage(){
  $('view').width = character && id>=10 && id<20?192:s.res
  $('view').height = character && id>=10 && id<20?128:s.res
  const [w,h]=extent(id,s)
  if(w){$('view').width=w;$('view').height=h}
  $('frame').style.aspectRatio=w?w+'/'+h:''
  $('frame').style.width=w?($('native').classList.contains('on')?w+'px':'min(96cqw,'+94*w/h+'cqh)'):''
  $('frame').classList.toggle('scene', character && id>=10 && id<20)
  $('character').hidden=id<10 || id>=20
  $('character').setAttribute('aria-pressed',character)
  $('character').classList.toggle('on',character)
}
$('character').onclick=()=>{
  character=!character
  resizeStage()
  show(index)
}
const repeats=i=>i>=63||[24,25,29,30,36,39,40,58,62].includes(i)
function rebuild() {
  widgetFields()
  try {
    localStorage.setItem('openfx-1', JSON.stringify(settings))
  } catch {}
  dimensions()
  for (const [key] of sliders) {
    const el = $(key)
    el.value = Math.round(s[key] * (key === 'count' ? 1 : 100))
    fill(el)
    $(key + 'V').textContent = el.value + (key === 'count' ? '' : '%')
  }
  $('seek').max = Math.max(1,s.count - 1)
  $('strip').replaceChildren()
  resizeStage()
  frames = Array.from({ length: s.count }, (_, i) => {
    let el = make('canvas')
    el.width = el.height = s.res
    draw(el, id, i / (repeats(id)?s.count:s.count-1), s)
    const b = make('button')
    b.title = 'Frame ' + (i + 1)
    b.onclick = () => {
      pause(true)
      show(i)
    }
    b.append(el)
    $('strip').append(b)
    return el
  })
  draw(cards[id].firstChild, id, library[id].peak ** (1/s.timing), s)
  $('flip').classList.toggle('on', s.flip)
  show(Math.min(index, s.count - 1))
}
options($('finish'),[...Object.keys(finishes),'Classic'])
$('finish').onchange=()=>{
  s.finish=$('finish').value
  s.palette=0
  s.colors=classicColors(id-firstScreen)
  if(s.finish!=='Classic')s.colors=swatches(s.finish).slice(0,6)
  palette()
  rebuild()
}
options($('theme'), [...Object.keys(themes),'Custom'])
$('theme').lastElementChild.disabled=true
$('theme').onchange=()=>{
  s.theme=$('theme').value
  s.materials=scheme(s.theme)
  palette()
  queue()
}
function palette() {
  $('materials').hidden=id<20||id>=63
  $('paints').replaceChildren()
  if(id>=20&&id<63){
    $('theme').value=s.theme
    roles.forEach((role,i)=>{
      const input=make('input')
      input.type='color'
      input.title=role
      input.setAttribute('aria-label',role)
      input.value=s.materials[i]
      input.oninput=()=>{
        s.materials[i]=input.value
        s.theme=$('theme').value='Custom'
        queue()
      }
      $('paints').append(input)
    })
  }
  $('colors').replaceChildren()
  $('palette').selectedIndex = s.palette
  s.colors.forEach((hex, i) => {
    let a = make('input')
    a.type = 'color'
    a.value = hex
    a.title = 'Color ' + (i + 1)
    a.oninput = () => {
      s.colors[i] = a.value
      s.palette = library.length + 1
      $('palette').selectedIndex = library.length + 1
      queue()
    }
    $('colors').append(a)
  })
}
let pending
function queue() {
  cancelAnimationFrame(pending)
  pending = requestAnimationFrame(rebuild)
}
const sections=['astral','attack','ui','hud','armory','panels','screens']
const group=i=>i>=firstGun?4:i>=firstScreen?6:i>=firstPanel?5:i>=63?4:i>=42?3:Math.min(2,Math.floor(i/10))
sections.forEach((key,index)=>$(key).onclick=()=>{
  cards[[0,10,20,42,firstGun,firstPanel,firstScreen][index]].click()
  $('cards').parentElement.scrollTop=0
  if(location.hash==="#hero"||location.hash==="#forge"||location.hash==="#satchel"||location.hash==="#armory"&&index!==4)history.replaceState(null,'',location.pathname+location.search)
})
window.addEventListener('hashchange',()=>{if(location.hash==='#armory')$('armory').click()})
function changeMode(mode){
  s.mode=mode
  $('mode').selectedIndex=mode
  rebuild()
}
$('mode').onchange=()=>changeMode($('mode').selectedIndex)
$('amount').oninput=()=>{
  s.amount=Number($('amount').value)
  if(id===55)s.mode=1
  queue()
}
$('native').onclick=()=>{
  $('native').classList.toggle('on')
  $('zoom').click()
  resizeStage()
  show(index)
}
$('tone').onchange=()=>{s.tone=$('tone').value;rebuild()}
$('aspect').onchange=()=>{
  s.wide=$('aspect').selectedIndex===1
  rebuild()
}
function panelOptions(){
  const firearm=id>=firstGun,active=id>=firstPanel,atlas=id===81
  $('aspect').parentElement.hidden=!active||id>=firstScreen
  $('aspect').selectedIndex=s.wide?1:0
  $('tone').value=s.tone
  for(let i of [3,4])$('format').options[i].hidden=!active||firearm
  if((!active||firearm)&&$('format').selectedIndex>=3)$('format').selectedIndex=0
  $('native').hidden=!active
  $('res').parentElement.hidden=active
  $('fps').parentElement.hidden=atlas
  $('scale').parentElement.hidden=active||id<10
  $('shuffle').hidden=active&&id!==75&&id!==77
  $('density').parentElement.hidden=active&&id!==77
  $('density').parentElement.firstChild.textContent=id===77?'Stars':'Particles'
  $('count').parentElement.hidden=$('glow').parentElement.hidden=atlas
  if(active)$('modeField').hidden=atlas
  $('panelOptions').replaceChildren()
  $('stage').parentElement.classList.toggle('staticAtlas',atlas)
  $('palette').parentElement.querySelector('h4').textContent=atlas?'First column palette':'Palette'
  $('modeField').firstChild.textContent=active?'Content':'State / style'
  $('screenFields').hidden=id<firstScreen||firearm
  $('amountField').hidden=true
  if(firearm){
    $('modeField').firstChild.textContent='Preview and export'
    options($('mode'),['Weapon + FX','FX only','Weapon only · recoil','Still weapon'])
    $('mode').selectedIndex=s.mode
    $('density').parentElement.hidden=false
    $('shuffle').hidden=false
    $('flip').hidden=false
    return
  }
  if(id>=firstScreen){
    $('finish').value=s.finish
    $('brand').hidden=id!==firstScreen
    $('heroField').hidden=id!==firstScreen+21
    if(id===firstScreen+21)$('heroName').value=s.game.name??'LYRA'
    $('logo').value=s.title
    $('hint').textContent=hints[id-firstScreen]
    $('shuffle').hidden=false
    $('density').parentElement.hidden=false
    $('density').parentElement.firstChild.textContent='Stars'
    $('modeField').firstChild.textContent='Layers'
    options($('mode'),['Full scene','Transparent UI','Backdrop only'])
    $('mode').selectedIndex=s.mode
    return
  }
  if(!active||atlas)return
  options($('mode'),['Empty slots','Sample items','Bare layout'])
  $('mode').selectedIndex=s.mode
  const fields=[['focus','Selected slot',id===80?5:id===79?8:9]]
  if(id>=78)fields.push(['charge',id===79?'Ammo':id===80?'Mana':'Charge',100])
  if(id===78||id===79)fields.push(['health',id===78?'Health':'Heat',100])
  if(id===78)fields.push(['xp','XP',100],['level','Level',99])
  for(const [key,title,max] of fields){
    const label=make('label'),input=make('input'),value=make('span')
    label.className='range'
    input.type='range';input.min=key==='focus'?1:0;input.max=max;input.value=s[key]
    label.append(title,value,input)
    const sync=()=>{value.textContent=s[key]+(max===100?'%':'');fill(input)}
    input.oninput=()=>{s[key]=+input.value;sync();queue()}
    sync()
    $('panelOptions').append(label)
  }
  if(id===78){
    const label=make('label'),input=make('input')
    input.type='checkbox';input.checked=s.reflect
    input.onchange=()=>{s.reflect=input.checked;queue()}
    label.append(input,' Ground reflection')
    $('panelOptions').append(label)
  }
}
function widgetFields(){
  $('backInfo').textContent=id>=firstScreen&&id<firstGun&&s.mode!==1?'Scene backdrop':'Transparent background'
  if(id>=firstPanel)return
  const widget=widgets[id-42]
  $('modeField').hidden=!widget?.[5]
  $('amountField').hidden=!widget?.[6]
  if(widget?.[5]){
    options($('mode'),widget[5])
    $('mode').selectedIndex=s.mode
  }
  if(widget?.[6]){
    $('amountField').firstChild.textContent=widget[6]
    $('amount').step=id===44?10:1
    $('amount').value=s.amount
    $('amountV').textContent=id===44?s.amount/10:s.amount+'%'
    fill($('amount'))
  }
}
function pointerPosition(e){
  const r=$('view').getBoundingClientRect()
  const axis=(v,length)=>64+(v/length-.5)*128/s.scale
  return [axis(e.clientX-r.left,r.width),axis(e.clientY-r.top,r.height)]
}
function dragHUD(e){
  const [x,y]=pointerPosition(e)
  const scroll=id===55
  s.amount=Math.max(0,Math.min(100,Math.round(100*(scroll?(y-39)/49:(x-26)/76))))
  if(scroll||!s.mode)s.mode=1
  queue()
}
$('view').addEventListener('pointerdown',e=>{
  const [x,y]=pointerPosition(e)
  if((id===55&&x>=78)||(id===56&&y>=72)){
    $('view').setPointerCapture(e.pointerId)
    dragHUD(e)
  }
})
$('view').addEventListener('pointermove',e=>{
  if((id===55||id===56)&&$('view').hasPointerCapture(e.pointerId))dragHUD(e)
  if(id===60&&!s.mode){
    const [x,y]=pointerPosition(e)
    pause(true)
    show(Math.round((Math.abs(x-26)<13&&Math.abs(y-79)<13?.65:.04)*(s.count-1)))
  }
})
function indexTime(){return index/(frames.length-1)}
function interact(e){
  if(id>=firstGun){replay();return}
  if(id>=81)return
  if(id>=firstPanel){
    const r=$('view').getBoundingClientRect()
    const x=(e.clientX-r.left)*$('view').width/r.width,y=(e.clientY-r.top)*$('view').height/r.height
    const slot=frames[0].layout.slots.find(a=>['bar','card'].includes(a.role)&&x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)
    if(slot && (id!==78||slot.index>0&&slot.index<10)){
      s.focus=slot.index+(id===78?0:1)
      panelOptions()
      rebuild()
      return
    }
  }
  if(id<20)return
  const [x,y]=pointerPosition(e)
  const index=id-42
  const pick=(width,n)=>Math.max(1,Math.min(n,1+Math.floor((x-64)/width+n/2)))
  if(index===6)return changeMode(pick(28,4))
  if([8,12,15].includes(index))return changeMode(pick(index===15?30:36,3))
  if(index===11){
    const right=64+(84+Math.round(.32*s.amount))/2
    if(s.mode===2)return changeMode(0)
    if(y>=33&&y<=52&&x>right-17)return changeMode(2)
    if(y>=33&&y<=52&&x>right-30)return changeMode(s.mode?0:1)
  }
  if(index===13)return
  if(index===14){
    if(y>=72)return
    const t=indexTime()
    let fx=s.mode?[1,3].includes(s.mode):t>.33
    let checked=s.mode?[1,4].includes(s.mode):t>.54
    if(y<54)fx=!fx
    else checked=!checked
    return changeMode(fx?(checked?1:3):(checked?4:2))
  }
  if(index===18)return changeMode(s.mode===1?0:1)
  if(index===10&&s.mode===4)return
  if(index===10&&s.mode){changeMode(3);return}
  replay()
}
$('label').oninput=()=>{
  const input=$('label'),numbers=/^\d+$/.test(hud[id-20][4])
  input.value=input.value.toUpperCase().replace(numbers?/[^0-9]/g:/[^A-Z0-9 +.-]/g,'')
  s.label=input.value || hud[id-20][4]
  queue()
}
$('label').onblur=()=>{$('label').value=s.label||''}
$('heroName').oninput=()=>{
  s.game.name=$('heroName').value=$('heroName').value.toUpperCase().replace(/[^A-Z0-9 .+-]/g,'')
  queue()
}
$('logo').oninput=()=>{
  $('logo').value=$('logo').value.toUpperCase().replace(/[^A-Z0-9 .+-]/g,'')
  s.title=$('logo').value
  queue()
}
let drag=null
function xy(e){
  const r=$('view').getBoundingClientRect()
  return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*180/r.height]
}
function live(){
  const f=frames[index]
  f.layout=render(f,id,index/s.count,s)
  tint(f,s.tone)
  show(index)
}
function move(e){
  const [x,y]=xy(e),q=s.game
  if(drag.action==='slide')q.values[drag.value]=Math.max(0,Math.min(100,Math.round(x-drag.x)))
  else{
    q.panX=Math.max(-170,Math.min(170,Math.round(x-drag.x)))
    q.panY=Math.max(-85,Math.min(85,Math.round(y-drag.y)))
  }
  live()
}
$('view').addEventListener('pointerdown',e=>{
  if(id<firstScreen||id>=firstGun||s.mode===2)return
  const [x,y]=xy(e),q=s.game,n=id-firstScreen
  const hit=frames[index].layout.buttons.findLast(v=>x>=v.x&&y>=v.y&&x<v.x+v.w&&y<v.y+v.h&&(n!==3||v.action!=='pick'||(y>=34&&y<=137)))
  if(hit?.action==='slide'||(!hit&&(n===3||n===18))){
    drag={...(hit||{x:x-q.panX,y:y-q.panY}),playing}
    $('view').setPointerCapture(e.pointerId)
    pause(true)
    move(e)
  }else if(hit){
    if(hit.action==='copyCode'){
      const report=msg=>{if(s.game===q){q.notice=msg;queue()}}
      if(navigator.clipboard)navigator.clipboard.writeText('R7K4M2').then(()=>report('COPIED'),()=>report('COPY FAILED'))
      else report('COPY FAILED')
      return
    }
    const dest=act(n,q,hit.action,hit.value)
    if(dest!==undefined){cards[firstScreen+dest].click();cards[firstScreen+dest].scrollIntoView({block:'nearest'});return}
    if(hit.action==='advance'||hit.action==='draw'||n===6)index=0
    rebuild()
  }
})
$('view').addEventListener('pointermove',e=>{if(drag)move(e)})
$('view').addEventListener('lostpointercapture',()=>{
  if(!drag)return
  const resume=drag.playing
  drag=null
  rebuild()
  if(resume)pause(false)
})
$('view').addEventListener('wheel',e=>{
  const n=id-firstScreen
  if((n!==2&&n!==3&&n!==18&&n!==31)||s.mode===2)return
  e.preventDefault()
  const d=Math.sign(e.deltaY)
  if(n===31){act(n,s.game,'villagers',s.game.scroll+d);queue();return}
  act(n,s.game,n===2?'scroll':'zoom',n===2?s.game.scroll+d:-d)
  queue()
},{passive:false})
function init() {
  $('kitTools').hidden=group(id)!==4
  const attack=group(id)===1,ui=group(id)>=2
  sections.forEach((key,i)=>$(key).setAttribute('aria-pressed',group(id)===i))
  cards.forEach((el,i)=>el.hidden=group(i)!==group(id))
  const preset=hud[id-20]?.[4]
  $('view').title=id===55?'Drag the thumb':id===56?'Toggle or drag to adjust':id>=42&&id<63?'Click to interact or replay':ui?'Click to replay':''
  if(id>=firstScreen&&id<firstGun)$('view').title=hints[id-firstScreen]
  $('view').style.touchAction=id>=42?'none':'auto'
  $('view').style.cursor=ui?'pointer':''
  $('field').hidden=!preset
  if(preset){
    const numbers=/^\d+$/.test(preset)
    $('field').firstChild.textContent=numbers?'Value':'Label'
    $('label').maxLength=numbers?([21,34].includes(id)?2:id===47?3:4):id>=42?([42,43,53,62].includes(id)?6:8):6
    $('label').inputMode=numbers?'numeric':'text'
    $('label').value=s.label
  }
  $('scale').parentElement.hidden=!attack&&!ui
  $('scale').parentElement.firstChild.textContent=id>=63?'Item size':ui?'UI size':'Attack size'
  $('timing').parentElement.hidden=!attack
  $('flip').hidden=ui&&(id<63||id>=firstPanel)
  panelOptions()
  cards.forEach((el, i) => el.classList.toggle('selected', id === i))
  $('name').textContent = library[id].name
  for (const k of ['res', 'fps']) $(k).value = s[k]
  palette()
  index = loop ? Math.round(library[id].peak ** (1/s.timing) * (s.count - 1)) : 0
  rebuild()
  pause(id===81)
  if (loop && !ui) last += 550
}
for (const k of ['res', 'fps'])
  $(k).onchange = () => {
    s[k] = +$(k).value
    rebuild()
  }
for (const [k] of sliders)
  $(k).oninput = () => {
    s[k] = +$(k).value / (k === 'count' ? 1 : 100)
    queue()
  }
$('format').onchange = dimensions
$('palette').onchange = () => {
  s.palette = $('palette').selectedIndex
  if (s.palette !== library.length + 1) s.colors = !s.palette&&finishes[s.finish]?swatches(s.finish).slice(0,6): !s.palette&&s.finish==="Classic"?classicColors(id-firstScreen):[...library[s.palette ? s.palette - 1 : id].colors]
  palette()
  rebuild()
}
$('reset').onclick = () => {
  s = settings[id] = defaults(id)
  init()
}
$('shuffle').onclick = () => {
  s.seed++
  rebuild()
}
$('flip').onclick = () => {
  s.flip = !s.flip
  rebuild()
}
$('grid').onclick = () => {
  $('grid').classList.toggle('on', !$('stage').classList.toggle('plain'))
}
$('bg').onclick = () => {
  const a = ['night', 'black', 'check', 'light']
  $('stage').classList.remove(a[bg])
  bg = (bg + 1) % 4
  $('stage').classList.add(a[bg])
}
$('full').onclick = () => $('stage').classList.toggle('expanded')
for (const [k, d] of [
  ['plus', 0.25],
  ['minus', -0.25],
  ['zoom', 0],
])
  $(k).onclick = () => {
    zoom = d ? Math.min(3, Math.max(0.5, zoom + d)) : 1
    $('view').style.transform = 'scale(' + zoom + ')'
    $('zoom').textContent = zoom * 100 + '%'
  }
$('seek').oninput = () => {
  pause(true)
  show(Math.min(frames.length-1,+$('seek').value))
}
$('play').onclick = () => {
  if (!playing && index >= frames.length - 2) show(0)
  pause(playing)
}
$('loop').onclick = () => $('loop').classList.toggle('on', (loop = !loop))
$('next').onclick = () => {
  pause(true)
  show((index + 1) % frames.length)
}
$('prev').onclick = () => {
  pause(true)
  show((index + frames.length - 1) % frames.length)
}
const rack=$('rack'),embedded=rack.querySelector('iframe')
function openRack(wall){
  embedded.src='rack.html?'+Math.max(0,id-firstGun)+(wall?'#wall':'')
  rack.showModal()
}
$('loadout').onclick=()=>openRack(false)
$('wall').onclick=()=>openRack(true)
$('return').onclick=()=>rack.close()
rack.onclose=()=>embedded.removeAttribute('src')
window.addEventListener('message',e=>{
  if(!rack.open||e.source!==embedded.contentWindow||e.origin!==location.origin)return
  const gun=e.data?.gun
  if(!Number.isInteger(gun)||gun<0||gun>=library.length-firstGun)return
  rack.close()
  cards[firstGun+gun].click()
  cards[firstGun+gun].scrollIntoView({block:'nearest'})
})
onkeydown = (e) => {
  if(rack.open)return
  if(id===firstScreen+7&&s.game.binding>=0&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    e.preventDefault()
    if(e.key!=='Escape'){
      const key=e.key===' '?'SPACE':e.key.toUpperCase()
      if(!/^[A-Z0-9.+-]{1,12}$/.test(key))return
      s.game.keys[s.game.binding]=key
    }
    s.game.binding=-1
    rebuild()
    return
  }
  if(id===firstScreen+13&&s.game.deleting!=null&&e.key==='Escape'){act(13,s.game,'erase',0);rebuild();return}
  if(id===firstScreen+10&&e.key==='Escape'){act(10,s.game,'cancel');rebuild();return}
  if (e.key === 'Escape') $('stage').classList.remove('expanded')
  if (e.target.matches('select,input')) return
  const k = { ' ': 'play', ArrowRight: 'next', ArrowLeft: 'prev' }[e.key]
  if (k) {
    e.preventDefault()
    $(k).click()
  }
}
function tick(now) {
  const ms = 1000 / s.fps
  if (playing && now - last >= ms) {
    const n = Math.floor((now - last) / ms)
    last += n * ms
    const hit=id>=20?-1:contactFrame(id,s)
    if(character && id>=10 && id<20 && index<hit && index+n>=hit){
      show(hit)
      last=now+55
      requestAnimationFrame(tick)
      return
    }
    if (!loop && index + n >= frames.length) {
      pause(true)
      show(frames.length - (id>=20?1:2))
    } else show((index + n) % frames.length)
  }
  requestAnimationFrame(tick)
}
const png = (c) => new Promise((resolve) => c.toBlob(resolve))
$('save').onclick = async () => {
  if(id===firstScreen+7&&s.game.binding>=0){s.game.binding=-1;rebuild()}
  const exportId=id
  const cfg = structuredClone(s),
    list = frames,
    mode = $('format').selectedIndex,
    name = library[id].name.toLowerCase().replaceAll(' ', '-')
  const n = list[0].width, h=list[0].height,
    cols = Math.ceil(Math.sqrt(list.length)),
    rows = Math.ceil(list.length / cols)
  $('save').disabled = true
  try {
    let file
    if(mode>=3){
      delete cfg.res
      const files=await layerFiles(exportId,name,cfg,list,index,mode===4)
      file=new Blob([zipSync(files,{level:1})],{type:'application/zip'})
    }else if (mode === 2) file = await png(list[index])
    else {
      const sheet = make('canvas')
      sheet.width = cols * n
      sheet.height = rows * h
      const files = {},
        atlas = {
          name,
          settings: cfg,
          loop: repeats(id),
          pivot: { x: n / 2, y: h / 2 },
          layout:list[0].layout,
          image: mode ? null : 'sheet.png',
          frames: [],
        }
      for (const [i, c] of list.entries()) {
        const x = (i % cols) * n,
          y = Math.floor(i / cols) * h,
          filename = String(i).padStart(3, '0') + '.png'
        if (mode) files[filename] = new Uint8Array(await (await png(c)).arrayBuffer())
        else sheet.getContext('2d').drawImage(c, x, y)
        atlas.frames.push({
          filename: mode ? filename : 'sheet.png',
          x: mode ? 0 : x,
          y: mode ? 0 : y,
          w: n,
          h,
          duration: 1000 / cfg.fps,
        })
      }
      if(atlas.layout){
        delete cfg.res
        if(exportId>=firstGun){atlas.pivot=atlas.layout.muzzle}
        else if(exportId>=firstScreen){
          const sample=make('canvas')
          sample.width=96;sample.height=48
          screen(sample,-1,0,cfg)
          tint(sample,cfg.tone)
          files['frames.png']=new Uint8Array(await (await png(sample)).arrayBuffer())
          atlas.layout.templates=['ornate','plain'].map((style,i)=>({style,x:i*48,y:0,w:48,h:48,inset:i?4:22,image:'frames.png'}))
          atlas.layout.frames=atlas.layout.frames.filter(f=>f.x>=0&&f.x+f.w<=320&&f.y>=0&&f.y+f.h<=180)
        }
        if(exportId<firstGun)files['panel.png']=new Uint8Array(await (await png(list[0])).arrayBuffer())
        for(const rect of atlas.layout.borders||[]){
          const tile=make('canvas')
          tile.width=tile.height=32
          tile.getContext('2d').drawImage(list[0],-rect.x,-rect.y)
          files['borders/'+rect.name+'.png']=new Uint8Array(await (await png(tile)).arrayBuffer())
        }
      }
      if (!mode) files['sheet.png'] = new Uint8Array(await (await png(sheet)).arrayBuffer())
      files['atlas.json'] = strToU8(JSON.stringify(atlas, null, 2))
      file = new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' })
    }
    let a = make('a')
    a.href = URL.createObjectURL(file)
    a.download = name + (mode>=3?'-layers':'') + (mode === 2 ? '.png' : '.zip')
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    $('status').textContent = 'Exported ' + a.download
  } catch {
    $('status').textContent = 'Export failed. Try a smaller size.'
  } finally {
    $('save').disabled = false
    $('status').hidden = false
    clearTimeout(toast)
    toast = setTimeout(() => ($('status').hidden = true), 2500)
  }
}
function replay(){
  show(0)
  pause(false)
}
$('view').addEventListener('pointerenter',()=>{if(id===25) replay()})
$('view').addEventListener('click',interact)
init()
requestAnimationFrame(tick)
