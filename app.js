'use strict'
const find = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const sections = all('main > section')
const menu = find('#menu')
const nav = find('#nav')
const timeline = find('#timeline')
const language = find('.languages a:not([aria-current])')
const current = new URLSearchParams(location.search)

function toggleMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')))
document.addEventListener('click',event=>{
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
let active = 'home'
function highlight() {
  const h = innerHeight
  const bottom = scrollY + h >= document.body.offsetHeight - 3
  const section = bottom ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<=Math.max(125,h*.28)).at(-1)
  active = section?.id || 'home'
  for (const a of all('#nav a')) {
    if(a.hash==='#'+active) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
let queued = false
function scheduleHighlight(){
  if(queued) return
  queued=true
  requestAnimationFrame(()=>{queued=false; highlight()})
}
addEventListener('scroll',scheduleHighlight,{passive:true})
addEventListener('resize',scheduleHighlight)
addEventListener('load',highlight)

function press(attr,value) {
  for(const button of all('[data-'+attr+']')) button.setAttribute('aria-pressed', String(button.dataset[attr]===String(value)))
}
function showOnly(attr,value) {
  for(const element of all('[data-'+attr+']')) element.hidden = element.dataset[attr]!==String(value)
}
function selectView(view) {
  press('view',view)
  for(const panel of all('.tree-panel')) panel.hidden=panel.id!==view
}
function selectBranch(value) {
  press('branch',value)
  showOnly('bio',value)
}
function selectLetter(value) {
  press('letter',value)
  showOnly('verse',value)
}
let start = 1
function selectGeneration(g) {
  start = Math.floor((g-1)/5)*5+1
  const end = Math.min(start+4,29)
  for(const b of all('[data-gen]')) b.hidden = +b.dataset.gen<start || +b.dataset.gen>end
  press('gen',g)
  showOnly('person',g)
  find('#prev').disabled = start===1
  find('#next').disabled = end===29
  find('#jump').value = String(g)
  find('#gen-range').textContent=start+'–'+end+' / 29'
}
for (const [attr,select] of Object.entries({view:selectView,branch:selectBranch,letter:selectLetter,gen:selectGeneration})) {
  for(const b of all('[data-'+attr+']')) {
    b.addEventListener('click',()=>select(attr==='gen'?Number(b.dataset.gen):b.dataset[attr]))
  }
}
find('#jump').addEventListener('change',e=>selectGeneration(Number(e.target.value)))
find('#prev').addEventListener('click',()=>selectGeneration(start-5))
find('#next').addEventListener('click',()=>selectGeneration(start+5))

// A chapter opens the chronology at the corresponding place.
function openTimeline(place) {
  const target=all('.era').find(el=>el.id==='event-'+place)
  timeline.showModal()
  timeline.scrollTop=target ? target.offsetTop-find('.timeline-bar').offsetHeight-18 : 0
}
for (const b of all('[data-story]')) b.addEventListener('click',()=>openTimeline(b.dataset.story))
find('.close').addEventListener('click',()=>timeline.close())
timeline.addEventListener('click',event=>{
  if(event.target!==timeline) return
  const r=timeline.getBoundingClientRect()
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) timeline.close()
})

// Pass only the public record numbers and section to the other edition.
find('.languages a[aria-current]').addEventListener('click',e=>e.preventDefault())
function localizeLink(){
  highlight()
  const url = new URL(language.getAttribute('href'),location.href)
  url.search=''
  const section = timeline.open ? 'journey' : active
  url.hash = section==='home'?'':section
  const branch=find('[data-branch][aria-pressed=true]').dataset.branch
  const letter=find('[data-letter][aria-pressed=true]').dataset.letter
  if(find('#branches').hidden) url.searchParams.set('generation',find('#jump').value)
  if(branch!=='0') url.searchParams.set('branch',branch)
  if(letter!=='9') url.searchParams.set('character',letter)
  const items=all('details').map((el,i)=>el.open?i:'').join('')
  if(items) url.searchParams.set('documents',items)
  language.href = url.href
}
language.addEventListener('focus',localizeLink)
language.addEventListener('click',localizeLink)
function numberParam(key,max,fallback) {
  const raw=current.get(key)
  return raw!==null && /^\d+$/.test(raw) && +raw<=max?+raw:fallback
}
const generation=numberParam('generation',29,0)
if(generation>0) {
  selectView('ancestry')
  selectGeneration(generation)
}
selectBranch(numberParam('branch',6,0))
selectLetter(numberParam('character',21,9))
all('details').forEach((el,i)=>{el.open=(current.get('documents')||'').includes(String(i))})
highlight()
