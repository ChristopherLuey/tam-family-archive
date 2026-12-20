import {lineage, branches} from './history.mjs'

// Coordinates are thousandths of the painted canvas. The last point of each
// curve also places its nameplate, so the two stay joined as the artwork scales.
const wide = {
  a:'M490 693 Q491 532 398 509 C332 456 339 567 294 595 S218 547 115 588',
  b:'M490 693 Q484 543 409 487 C369 429 330 529 278 447 S241 409 187 322',
  c:'M490 693 C495 462 458 406 420 354 C398 316 341 336 365 180',
  d:'M490 693 C495 451 484 414 469 310 S478 204 500 126',
  e:'M490 693 Q485 480 549 398 C594 338 588 372 609 290 L635 180',
  f:'M490 693 Q508 550 575 505 C629 436 668 579 702 485 S770 414 813 322',
  g:'M490 693 Q508 550 575 505 C640 449 660 594 720 573 S787 553 885 588',
  h:'M490 693 C495 462 459 406 420 354 Q379 298 408 353',
  i:'M490 693 Q485 480 549 398 Q570 357 592 353',
  j:'M490 693 C495 462 458 406 420 354 C398 316 341 336 305 131',
  k:'M490 693 Q485 480 549 398 C594 338 588 372 609 290 L695 131',
  l:'M490 693 Q484 543 409 487 C369 429 330 529 278 447 S237 409 146 335',
  m:'M490 693 Q508 550 575 505 C629 436 668 579 702 485 S770 414 854 335'
}
const tall = {
  a:'M492 759 Q499 525 347 538 C280 560 266 570 188 548',
  b:'M492 759 Q506 423 371 391 C301 388 259 423 189 332',
  c:'M492 759 Q516 310 403 259 Q332 237 284 135',
  d:'M492 759 Q516 310 445 239 Q431 179 500 114',
  e:'M492 759 Q475 315 582 278 C700 250 659 214 716 135',
  f:'M492 759 Q449 489 655 425 Q732 397 811 332',
  g:'M492 759 Q490 554 645 573 Q697 596 812 548',
  h:'M492 759 Q462 351 339 328 Q265 312 189 239',
  i:'M492 759 Q491 334 668 303 Q748 274 811 239',
  j:'M492 759 Q545 310 415 264 Q337 201 304 81',
  k:'M492 759 Q491 315 587 278 Q676 250 696 81',
  l:'M492 759 Q506 423 371 391 Q301 388 175 393',
  m:'M492 759 Q449 489 655 425 Q732 397 825 393'
}
const positions = ['', 'd','ce','bdf','bcef','abdfg','abcefg','abcdefg','aljhikmg']
const mobilePositions = {...positions,8:'alhjkimg'}
function coords(id,shapes){
  return shapes[id].match(/\d+/g).slice(-2).map(v=>Number(v)/10+'%')
}
function limbs(shapes,orientation){
  return `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" class="limbs ${orientation}" aria-hidden="true">${Object.entries(shapes).map(([key,d])=>`<path data-limb="${key}" pathLength="1" vector-effect="non-scaling-stroke" d="${d}"/>`).join('')}</svg>`
}
export function nameAt(g,zh){
  const special={1:['Youqian','有虔'],29:['Tam Pok Choi','譚璞才']}
  return special[g]?.[zh?1:0] || lineage[g-1][zh?0:1]
}

export function familyTree(zh, heading, icon) {
  const t=(en,cn)=>zh?cn:en
  const name=g=>nameAt(g,zh)
  const generation=g=>t(`Generation ${g}`,`第 ${g} 世`)
  const sonTitle=i=>t(['First son','Second son','Third son','Fourth son','Fifth son','Sixth son'][i],['長子','次子','三子','四子','五子','六子'][i])
  const notes={
    1:t('Youqian, also known as Hongzhi (宏帙), led his family to Nanxiong in 962 according to the Guangdong register.','有虔翁諱崇紀，字宏帙。據廣東譜記載，他於 962 年率族人遷至南雄。'),
    2:t('His brother Hong held office in Guangzhou. The genealogy follows Han’s descendants.','兄長洪公在廣州任職。本支世系由瀚公傳下。'),
    20:t('His name lives on in the Yekon Association in America.','旅美後人以儒簡公之名成立美國儒簡親誼會。'),
    26:t('His formal name was Faxiang (發祥).','堂傳公諱發祥。'),
    29:t('Also known as Tom Pock Choy, he was Jixian’s son and Qifang’s grandson. Each of his six sons heads a branch of the family.','璞才公是紀賢之子、齊芳之孫，英文名為 Tom Pock Choy。璞才公的六個兒子各成一房。')
  }
  const families = lineage.map(([cn,en,wives,sons],idx)=>{
    const g=idx+1
    const children=sons||branches.map(([english,chinese])=>[chinese,english])
    const count=children.length
    const next=sons?sons.findIndex(([z])=>z===lineage[g][0]):-1
    if((sons&&next<0)||!positions[count])throw Error('Unexpected register entry '+g)
    const spouses=g===29 ? t('Yee (余), Kam (甘)','余氏、甘氏') : wives.map(([z,e])=>t(`${e} (${z})`,z+'氏')).join(t(', ','、'))
    const childName=i=>g===28 && i===next ? name(29) : children[i][zh?0:1]
    const otherName= g===29?t('譚璞才','Tam Pok Choi'):g===1?t('有虔','Youqian'):t(cn,en)
    const leaves=children.map(([z,e],i)=>{
      const key=positions[count][i],mobile=mobilePositions[count][i]
      const [x,y]=coords(key,wide),[mx,my]=coords(mobile,tall)
      const main=next===i
      const ordinal=!sons?sonTitle(i):main?t('Direct line','本支'):null
      return `<button type="button" class="leaf${main?' successor':''}" data-branch="${i+1}" data-wide="${key}" data-tall="${mobile}" style="--x:${x};--y:${y};--mx:${mx};--my:${my}" aria-controls="kin-record" aria-pressed="false">
        ${ordinal?`<span class="rank">${ordinal}</span>`:''}<span class="leaf-name">${childName(i)}</span><span class="second-name">${t(z,e)}</span>
      </button>`
    }).join('')
    const front=`<div data-bio="0">
      <div class="kicker">${generation(g)}</div>
      <h3>${name(g)} <span>${otherName}</span></h3>
      ${notes[g]?`<p>${notes[g]}</p>`:''}
      <dl>
        ${g>1?`<div><dt>${t('Father','父親')}</dt><dd>${name(g-1)}</dd></div>`:''}
        <div><dt>${wives.length===1?t('Wife’s surname','配偶姓氏'):t('Wives’ surnames','配偶姓氏')}</dt><dd>${spouses}</dd></div>
        <div><dt>${t('Sons listed','譜載兒子')}</dt><dd>${count}</dd></div>
      </dl>
    </div>`
    const bios=children.map(([z,e],i)=>{
      const b=branches[i]
      const text= !sons ? t(b[4],b[5]) : i===next ?
        (notes[g+1] || t(`The register follows ${childName(i)}’s descendants in the line to Tam Pok Choi.`,`廣東譜記載本支經${childName(i)}傳至璞才公。`)) :
        t(`The register lists ${childName(i)} among ${name(g)}’s sons. The line to Tam Pok Choi runs through his brother ${childName(next)}.`,`譜載${childName(i)}為${name(g)}之子。傳至璞才公的一支，出自其兄弟${childName(next)}。`)
      return `<div data-bio="${i+1}" hidden>
        <div class="kicker">${generation(g+1)}${!sons?' · '+sonTitle(i):i===next?t(' · Direct line',' · 本支'):''}</div>
        <h3>${sons?childName(i):t(b[2],b[3])}${sons?` <span>${t(z,e)}</span>`:''}</h3>
        <p>${text}</p>
        <dl><div><dt>${t('Father','父親')}</dt><dd>${name(g)}</dd></div></dl>
      </div>`
    }).join('')
    return {crown:`<div class="crown" data-family="${g}" data-count="${count}" ${g===29?'':'hidden'}>
      <button type="button" class="trunk" data-branch="0" aria-pressed="true" aria-controls="kin-record">
        <span class="rank">${generation(g)}</span><span class="leaf-name">${name(g)}</span><span class="second-name">${otherName}</span>
      </button>
      ${leaves}
      ${g>1?`<button class="root-link" data-parent="${g-1}">${icon('down')}${t('Father','父親')} · ${name(g-1)}</button>`:''}
    </div>`,
    record:`<div data-person="${g}" ${g===29?'':'hidden'}>${front}${bios}</div>`}
  })

  return `<div class="section-head">
      ${heading}
      <div class="gen-picker">
        <button id="prev" aria-label="${t('Previous generation','上一代')}">${icon('arrow')}</button>
        <select id="jump" aria-label="${t('Choose a generation','選擇世代')}">
          ${lineage.map((row,i)=>`<option value="${i+1}" ${i===28?'selected':''}>${generation(i+1)} · ${name(i+1)}</option>`).join('')}
        </select>
        <button id="next" aria-label="${t('Next generation','下一代')}" disabled>${icon('arrow')}</button>
      </div>
    </div>
    <p class="intro">${t('Select a name to read its record. Start at the roots to trace the family back through 29 generations.','點選樹上的名字查看族譜記錄，沿著樹根上溯廣東譚氏二十九代世系。')}</p>
    <div class="grove">
      <div class="painting" role="group" aria-label="${t('Father and sons','父子世系')}">
        <picture><source media="(max-width: 700px)" srcset="assets/tree-mobile.webp"><img src="assets/tree.webp" alt="" width="1774" height="887" loading="lazy"></picture>
        ${limbs(wide,'wide')}${limbs(tall,'tall')}
        ${families.map(f=>f.crown).join('')}
      </div>
      <div class="kin">
        <div id="kin-record" aria-live="polite" aria-atomic="true">${families.map(f=>f.record).join('')}</div>
        <div class="kin-actions">
          <button id="follow" hidden>${t('Follow','下溯至')} <span></span>${icon('arrow')}</button>
          <button id="six">${icon('tree')}${t('Six branches','六房分支')}</button>
        </div>
      </div>
    </div>`
}
