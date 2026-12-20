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
function selectLetter(value) {
  press('letter',value)
  showOnly('verse',value)
}
for(const b of all('[data-letter]')) b.addEventListener('click',()=>selectLetter(b.dataset.letter))

const tree = find('#tree')
const jump = find('#jump')
const follow = find('#follow')
const six = find('#six')
let generation=29
let selected=0

function lightBranch(button){
  for(const path of all('[data-limb]')) {
    const orientation=path.parentElement.classList.contains('tall')?'tall':'wide'
    path.classList.toggle('lit',path.dataset.limb===button.dataset[orientation])
  }
}
function selectBranch(value){
  const family=find('[data-family="'+generation+'"]')
  const button=family.querySelector('[data-branch="'+value+'"]') || family.querySelector('.trunk')
  selected=Number(button.dataset.branch)
  for(const node of family.querySelectorAll('[data-branch]')) {
    node.setAttribute('aria-pressed',String(node===button))
  }
  for(const note of find('[data-person="'+generation+'"]').querySelectorAll('[data-bio]')) {
    note.hidden=Number(note.dataset.bio)!==selected
  }
  const direct=family.querySelector('.successor')
  lightBranch(selected?button:direct||button)
  follow.hidden=!direct
  if(direct) follow.querySelector('span').textContent=direct.querySelector('.leaf-name').textContent
  six.hidden=(generation===29)
  find('.kin-actions').hidden=!direct && six.hidden
}
function selectGeneration(number,branch=0){
  if(number<1||number>29)return
  generation=number
  jump.value=String(number)
  showOnly('family',number)
  showOnly('person',number)
  find('#prev').disabled=number===1
  find('#next').disabled=number===29
  selectBranch(branch)
}
function visitGeneration(number){
  selectGeneration(number)
  const trunk=tree.querySelector('.crown:not([hidden]) .trunk')
  trunk.focus({preventScroll:true})
  if(tree.getBoundingClientRect().top < 0) tree.scrollIntoView({block:'start'})
}

tree.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button) return
  if(button.hasAttribute('data-branch'))selectBranch(Number(button.dataset.branch))
  if(button.hasAttribute('data-parent'))visitGeneration(Number(button.dataset.parent))
})
jump.addEventListener('change',()=>selectGeneration(Number(jump.value)))
find('#prev').addEventListener('click',()=>selectGeneration(generation-1))
find('#next').addEventListener('click',()=>selectGeneration(generation+1))
follow.addEventListener('click',()=>visitGeneration(generation+1))
six.addEventListener('click',()=>visitGeneration(29))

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
  const branch=String(selected)
  const letter=find('[data-letter][aria-pressed=true]').dataset.letter
  if(generation<29) url.searchParams.set('generation',String(generation))
  if(branch!=='0') url.searchParams.set(generation===29?'branch':'son',branch)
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
const initial=numberParam('generation',29,29)||29
selectGeneration(initial,initial===29?numberParam('branch',6,0):numberParam('son',8,0))
selectLetter(numberParam('character',21,9))
all('details').forEach((el,i)=>{el.open=(current.get('documents')||'').includes(String(i))})
highlight()
