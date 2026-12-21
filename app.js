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
  requestAnimationFrame(()=>{queued=false; highlight(); syncTree()})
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
const familyDialog=find('#family-dialog')
const lineage=find('.lineage')
const rows=all('[data-row]')
const mapButtons=all('.tree-map button')
const picker=find('#tree-jump')
const previous=find('#tree-prev')
const next=find('#tree-next')
const toolbar=find('.tree-nav')
const header=find('header')
let level=1

// Route branches in the whitespace between the measured nameplates. On
// narrow screens the direct line moves to the left and brothers stack at right.
function connectTree(){
  const origin=lineage.getBoundingClientRect()
  function box(el){
    const r=el.getBoundingClientRect()
    const left=r.left-origin.left, top=r.top-origin.top
    return {left,top,x:left+r.width/2,y:top+r.height/2,right:left+r.width,bottom:top+r.height}
  }
  const paths=[]
  const line=(d,kind='limb')=>paths.push(`<path class="${kind}" d="${d}"/>`)
  const sprig=(x,y,side)=>paths.push(`<path class="sprig" transform="translate(${x} ${y}) scale(${side} 1)" d="M0 0Q1 -11 14 -11Q11 -1 0 0M0 0Q-9 0 -10 -7Q-2 -7 0 0"/>`)
  function fork(x,y,nodes,side,rail){
    if(!nodes.length)return
    const bottom=nodes.at(-1).y
    line(`M${x} ${y} C${x+side*38} ${y+10} ${rail} ${y-4} ${rail} ${y+31} V${bottom-17}`)
    for(const b of nodes){
      const end=side===1?b.left:b.right
      line(`M${rail} ${b.y-17} Q${rail} ${b.y} ${end} ${b.y}`)
    }
  }
  let parent=box(rows[0].querySelector('.direct'))
  for(const row of rows.slice(1)){
    const bounds=box(row)
    const x=parent.x, y=bounds.top-32
    const branches=Array.from(row.querySelectorAll('.offshoot'),box)
    const main=row.querySelector('.direct')
    if(main){
      const child=box(main)
      const west=branches.filter(b=>b.x<x),east=branches.filter(b=>b.x>x)
      if(west.length)fork(x,y,west,-1,(child.left+west[0].right)/2)
      if(east.length)fork(x,y,east,1,(child.right+east[0].left)/2)
      line(`M${x} ${parent.bottom} L${child.x} ${child.top}`,'stem')
      sprig(x,y,west.length?-1:1)
      parent=child
    }else{
      // Six branches occupy one row or, on smaller screens, three pairs.
      const spread=branches[0].y===branches.at(-1).y
      const center=bounds.x
      line(`M${x} ${parent.bottom} V${y-8} C${x} ${y+3} ${center} ${y-10} ${center} ${y+3}`,'stem')
      if(spread){
        for(const b of branches)line(`M${center} ${y+3} C${center} ${y+16} ${b.x} ${y+3} ${b.x} ${b.top}`)
      }else{
        line(`M${center} ${y+3} V${branches.at(-1).y-16}`)
        for(const b of branches)line(`M${center} ${b.y-16} Q${center} ${b.y} ${b.x<center?b.right:b.left} ${b.y}`)
      }
      sprig(center,y+3,1)
    }
  }
  find('.links').innerHTML=paths.join('')
}
new ResizeObserver(connectTree).observe(lineage)
document.fonts.ready.then(connectTree)

// Use the page's own scroll position so the same gestures work throughout
// the archive. The picker and the miniature always point to the same row.
function readingLine(){
  const top=header.offsetHeight+toolbar.offsetHeight
  return top+Math.min(255,(innerHeight-top)*.36)
}
function markLevel(g){
  level=g
  picker.value=String(g)
  previous.disabled=g===1
  next.disabled=g===rows.length
  for(const el of [rows,mapButtons]){
    for(const item of el)item.classList.toggle('here',item===el[g-1])
  }
}
function syncTree(){
  if(familyDialog.open)return
  const target=readingLine()
  const chart=lineage.getBoundingClientRect()
  if(chart.top>innerHeight||chart.bottom<0)return
  const g=rows.findLastIndex(row=>row.getBoundingClientRect().top<=target+22)+1 || 1
  if(g!==level)markLevel(g)
}
function goToLevel(g){
  const row=rows[g-1]
  if(!row)return
  const r=row.getBoundingClientRect()
  const headerHeight=header.offsetHeight+toolbar.offsetHeight
  let offset=Math.max(headerHeight+37,readingLine()-r.height/2)
  // Keep Tam Pok Choi and his sons together when the last row wraps to three pairs.
  if(g===rows.length){
    const father=rows[g-2].getBoundingClientRect()
    const familyTop=headerHeight+24+(r.top-father.top)
    offset=Math.max(offset,Math.min(familyTop,readingLine(),innerHeight-r.height-20))
  }
  window.scrollBy({top:r.top-offset,behavior:'instant'})
  markLevel(g)
}
markLevel(1)
picker.addEventListener('change',()=>goToLevel(Number(picker.value)))
previous.addEventListener('click',()=>goToLevel(level-1))
next.addEventListener('click',()=>goToLevel(level+1))
for(const b of all('[data-to]'))b.addEventListener('click',()=>goToLevel(Number(b.dataset.to)))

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
  familyDialog.scrollTop=0
  tree.querySelector('.crown:not([hidden]) .trunk').focus({preventScroll:true})
}

let opener
function findRelative(g,son){
  const direct=find('[data-family="'+g+'"] .successor')
  if(son && Number(direct?.dataset.branch)===son)return rows[g].querySelector('.direct')
  return lineage.querySelector(`[data-g="${g}"][data-son="${son}"]`)
}
function openFamily(button,g=Number(button.dataset.g),son=Number(button.dataset.son)){
  opener=button
  selectGeneration(g,son)
  familyDialog.showModal()
  familyDialog.scrollTop=0
}
lineage.addEventListener('click',event=>{
  const name=event.target.closest('.relative')
  if(name)openFamily(name)
})
familyDialog.addEventListener('click',event=>{
  if(event.target===familyDialog){
    const r=familyDialog.getBoundingClientRect()
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)familyDialog.close()
  }
  const button=event.target.closest('button')
  if(!button)return
  if(button.hasAttribute('data-branch'))selectBranch(Number(button.dataset.branch))
  if(button.hasAttribute('data-parent'))visitGeneration(Number(button.dataset.parent))
})
find('#family-close').addEventListener('click',()=>familyDialog.close())
familyDialog.addEventListener('close',()=>{
  const target=findRelative(generation,selected)
  if(target && target!==opener){
    goToLevel(Number(target.closest('.line-row').dataset.row))
    target.focus({preventScroll:true})
  }
})
jump.addEventListener('change',()=>{selectGeneration(Number(jump.value));familyDialog.scrollTop=0})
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
timeline.querySelector('.close').addEventListener('click',()=>timeline.close())
timeline.addEventListener('click',event=>{
  if(event.target!==timeline) return
  const r=timeline.getBoundingClientRect()
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) timeline.close()
})

// Pass only the public record numbers and section to the other edition.
find('.languages a[aria-current]').addEventListener('click',e=>e.preventDefault())
function localizeLink(event){
  highlight()
  const link=event.currentTarget
  const url = new URL(link.getAttribute('href'),location.href)
  url.search=''
  const section = timeline.open ? 'journey' : familyDialog.open ? 'tree' : active
  url.hash = section==='home'?'':section
  const letter=find('[data-letter][aria-pressed=true]').dataset.letter
  if(familyDialog.open){
    url.searchParams.set('view','family')
    url.searchParams.set('generation',String(generation))
    if(selected)url.searchParams.set(generation===29?'branch':'son',String(selected))
  }else if(section==='tree')url.searchParams.set('generation',String(level))
  if(letter!=='9') url.searchParams.set('character',letter)
  const items=all('details').map((el,i)=>el.open?i:'').join('')
  if(items) url.searchParams.set('documents',items)
  link.href = url.href
}
for(const link of [language,find('#family-language')]){
  link.addEventListener('focus',localizeLink)
  link.addEventListener('click',localizeLink)
}
function numberParam(key,max,fallback) {
  const raw=current.get(key)
  return raw!==null && /^\d+$/.test(raw) && +raw<=max?+raw:fallback
}
selectLetter(numberParam('character',21,9))
all('details').forEach((el,i)=>{el.open=(current.get('documents')||'').includes(String(i))})
highlight()

// Older links used "son" for a household and "branch" for the six branches.
const initial=numberParam('generation',rows.length,0)
const chosen=initial && initial<29 ? numberParam('son',8,0) : numberParam('branch',6,0)
if(location.hash==='#tree' && (initial||chosen)){
  addEventListener('load',async()=>{
    await document.fonts.ready
    const g=initial||29
    const target=chosen || current.get('view')==='family' ? findRelative(g,chosen) : null
    goToLevel(target && chosen?g+1:g)
    if(target)openFamily(target,g,chosen)
  })
}
