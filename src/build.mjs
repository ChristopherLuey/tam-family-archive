import {writeFileSync} from 'node:fs'
import {lineage, chapters, branches, poem, sounds, meanings, records} from './history.mjs'

const glyphs = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  up: 'M12 20V4m-6 6 6-6 6 6',
  down: 'M12 4v16m-6-6 6 6 6-6',
  expand: 'M5 19 19 5M6 5h13v13',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  plus: 'M4 12h16M12 4v16',
  earth: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20',
  tree: 'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4m-7 4v-4h14v4',
  time: 'M6 3v2m0 4v6m0 4v2M4 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m0 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 7h9m-9 10h9'
}
function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${glyphs[name]}"/></svg>`
}
function page(zh) {
  const t = (en,zhText) => zh ? zhText : en
  const local = term => term[zh?1:0]
  const gen = g => t(`Generation ${g}`, `第 ${g} 世`)
  const heading = (en,zhText) => `<h2>${t(en,zhText)}<span lang="${t("zh-Hant","en")}">${t(zhText,en)}</span></h2>`
  const brand = `<a class="brand" href="#home"><span class="seal" lang="zh-Hant">譚</span>${t('Tam Family Archive','譚氏家譜')}</a>`
  const nav = [
    ['home','Home','首頁'],['journey','Our journey','遷徙足跡'],['tree','Family tree','家族世系'],
    ['poem','Generation poem','字輩詩'],['records','Sources','文獻']
  ]
  const title = t('The Tam Family | Tam Family Archive','譚氏家譜｜遷徙足跡與世系')
  const description = t('Trace 29 generations of the Guangdong line, six branches of Tam Pok Choi’s family and the journey across the Pacific.', '追溯廣東譚氏二十九代世系，了解璞才公六房的故事與族人跨越太平洋的足跡。')
  const n = t(['First','Second','Third','Fourth','Fifth','Sixth'],['長子','次子','三子','四子','五子','六子'])
  const surname = [
    ['Tam','Cantonese','粵語'],['Tom','Early US spelling','早期美國拼法'],['Hom','Taishanese','台山話'],['Tan','Mandarin','普通話']
  ]
  const names = {1:['Youqian','有虔'],29:['Tam Pok Choi','璞才']}
  const displayName = i => names[i]?.[zh?1:0] || lineage[i-1][zh?0:1]
  const dates = chapters.map(c => `<section id="event-${c.id}" class="era">
    <img src="assets/${c.id}.webp" alt="" width="1536" height="1024" loading="lazy">
    <h3>${local(c.title)}</h3>
    ${c.events.map(([date,what,text])=>`<article><div class="date">${local(date)}</div><div><h4>${local(what)}</h4><p>${local(text)}</p></div></article>`).join('')}
    <aside>${local(c.note)}</aside>
  </section>`).join('')
  const tree = `<div id="branches" class="tree-panel">
    <button class="patriarch" data-branch="0" aria-pressed="true" aria-controls="branch-record">
      <span class="small">${gen(29)}</span><span class="root-title">${t('Tam Pok Choi','譚璞才')}<em>${t('譚璞才','Tam Pok Choi')}</em></span>
    </button>
    <div class="offspring">
      ${branches.map(([en,cn],i)=>`<div class="twig"><button data-branch="${i+1}" aria-pressed="false" aria-controls="branch-record">
        <span class="small">${t(n[i]+' son',n[i])}</span>
        <span class="branch-title">${t(en,cn)}</span>
        <span class="alias">${t(cn,en)}</span>
      </button></div>`).join('')}
    </div>
    <div id="branch-record" class="reading" aria-live="polite" aria-atomic="true">
      <div data-bio="0"><h3>${t('Tam Pok Choi · Tom Pock Choy','譚璞才 · Tom Pock Choy')}</h3>
      <p>${t('The son of Jixian and grandson of Qifang, Tam Pok Choi stands at the head of six branches. The register names two wives, Yee (余) and Kam (甘). Select a son to read his branch record.', '璞才公是紀賢之子、齊芳之孫，為六房之祖。族譜記有兩位配偶，分別為余氏和甘氏。點選各房可閱覽記錄。')}</p></div>
      ${branches.map((b,i)=>`<div data-bio="${i+1}" hidden><h3>${t(b[2],b[3])}</h3><p>${t(b[4],b[5])}</p></div>`).join('')}
    </div>
  </div>
  <div id="ancestry" class="tree-panel" hidden>
    <div class="line-head">
      <label for="jump">${t('Go to a generation','選擇世代')}</label>
      <select id="jump">
      ${lineage.map(([cn,en],i)=>`<option value="${i+1}">${i+1} · ${t(displayName(i+1)+' '+cn,displayName(i+1)+' '+en)}</option>`).join('')}
      </select>
    </div>
    <div class="direct">
      ${lineage.map(([cn,en],i)=>`<button data-gen="${i+1}" aria-pressed="${i===0}" aria-controls="genealogy-record" ${i>4?'hidden':''}>
        <span class="small">${gen(i+1)}</span><span class="branch-title">${displayName(i+1)}</span>
        <span class="alias">${t(cn,en)}</span></button>`).join('')}
    </div>
    <div id="genealogy-record" class="reading" aria-live="polite" aria-atomic="true">
    ${lineage.map(([cn,en,wives,sons],i)=>{
      const family = wives.map(([z,e])=>t(e+' ('+z+')',z+'氏')).join(t(', ','、'))
      const note = {
        1: t('Youqian’s formal name was Chongji (崇紀) and his style name was Hongzhi (宏帙).','有虔翁諱崇紀，字宏帙。'),
        2: t('His elder brother Hong held office in Guangzhou. This line continues through Han.','兄長洪公在廣州任職。此一支由瀚公傳下。'),
        20: t('His name lives on in the Yekon Association in America.','旅美後人以儒簡公之名成立美國儒簡親誼會。'),
        26: t('His formal name was Faxiang (發祥).','堂傳公諱發祥。'),
        29: t('The register also calls him Pucai. His sons form the six branches.','璞才公的六個兒子分為六房。')
      }[i+1]
      return `<div data-person="${i+1}" ${i?'hidden':''}><h3>${t(displayName(i+1)+' · '+cn,displayName(i+1)+' · '+en)}</h3>
      <p>${note||''} ${t('The register names '+family+' as '+(wives.length>1?'his wives’ surnames':'his wife’s surname')+' and lists '+(sons===1?'one son':sons+' sons')+'.','譜載有 '+sons+' 子，配偶為'+family+'。')}
      ${i<28?t('The line continues through ','本支傳至')+displayName(i+2)+t('.','。'):''}</p></div>`
    }).join('')}
    </div>
    <div class="pager"><button class="text-btn prev" id="prev" disabled>${icon('arrow')}${t('Earlier','上五代')}</button>
    <span id="gen-range">1–5 / 29</span>
    <button class="text-btn" id="next">${t('Later','下五代')}${icon('arrow')}</button></div>
  </div>`
  const verses = poem.join('')
  const verseButtons = poem.map((line,j)=>`<div class="verse-row" lang="zh-Hant">${Array.from(line).map((ch,k)=>{
    const i = [0,8,15][j]+k
    return `<button data-letter="${i}" aria-label="${gen(i+20)} · ${ch}" aria-controls="poem-reading" aria-pressed="${i===9}">${ch}</button>`
  }).join('')}</div>`).join('')
  const verseNotes = Array.from(verses).map((ch,i)=>{
    const g=i+20
    const msg = g<30 ? ([23,24,25].includes(g)
      ? t(`The poem assigns this character to generation ${g}. The name in the register, ${lineage[g-1][0]} (${displayName(g)}), omits it.`,`按詩應用「${ch}」字。本支記載的姓名為「${lineage[g-1][0]}」，未用此字。`)
      : t(`This character appears in the name ${lineage[g-1][0]} (${displayName(g)}).`,`本支第 ${g} 世「${lineage[g-1][0]}」的名字中用到「${ch}」字。`))
    : g===30?t('The first two sons used 興 in their given names. Tom Wong used it in his courtesy name, 蓁興.','長子與次子以「興」入名，喬松則在字「蓁興」中沿用此字。')
    : g===31?t('Some descendants used 起 in courtesy names and 民 in their given names.','部分後人以「起」入字，名字則用「民」。')
    : t(`The poem suggests ${ch} for generation ${g}. Families choose whether to follow the custom.`,`字輩詩為第 ${g} 世安排「${ch}」字，各家可自行選擇是否沿用。`)
    return `<div data-verse="${i}" ${i===9?'':'hidden'}><div class="small">${gen(g)}</div>
      <h3>${ch} <span>${sounds[i]} · ${local(meanings[i])}</span></h3><p>${msg}</p></div>`
  }).join('')
  return `<!doctype html>
<html lang="${t('en','zh-Hant')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#fcfaf4">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://christopherluey.github.io/tam-family-archive/assets/hero.webp">
<link rel="alternate" hreflang="en" href="./">
<link rel="alternate" hreflang="zh-Hant" href="zh.html">
<link rel="icon" href="assets/seal.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/hero.webp" as="image">
<link rel="stylesheet" href="style.css">
<script src="app.js" defer></script>
</head>
<body>
<a href="#main" class="skip">${t('Skip to content','跳至正文')}</a>
<header>
  <div class="wrap bar">${brand}
    <nav id="nav" aria-label="${t('Main','主要選單')}">
    ${nav.map(([id,en,cn],i)=>`<a href="#${id}"${i===0?' aria-current="location"':''}>${t(en,cn)}</a>`).join('')}
    </nav>
    <div class="utilities">
      <div class="languages" aria-label="${t('Language','語言')}">${icon('earth')}
        <a href="index.html" lang="en" hreflang="en" ${zh?'':'aria-current="page"'}>EN</a><span></span>
        <a href="zh.html" lang="zh-Hant" hreflang="zh-Hant" ${zh?'aria-current="page"':''}>中文</a>
      </div>
      <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="${t('Menu','選單')}">${icon('menu')}${icon('close')}</button>
    </div>
  </div>
</header>
<main id="main">
  <section id="home" class="hero">
    <div class="wrap">
      <div class="hero-text">
        <div class="eyebrow" lang="${t('zh-Hant','en')}">${t('譚氏族譜','The Tam Family')}</div>
        <h1>${t('The Tam Family','譚氏族譜')}</h1>
        <p>${t('Trace 29 generations of the Guangdong lineage and follow the family’s journey across the Pacific to San Francisco.','從湖南茶陵到廣東南雄，從嶺南渡海至舊金山，沿著二十九代世系，尋訪譚氏家族的足跡。')}</p>
        <div class="actions">
          <a class="primary" href="#tree">${icon('tree')}${t('Explore family tree','探索家族世系')}</a>
          <a class="secondary" href="#journey">${t('Our journey','遷徙足跡')}${icon('down')}</a>
        </div>
      </div>
    </div>
  </section>
  <section id="journey" class="wrap block">
    <div class="section-head">${heading('Our journey','遷徙足跡')}
      <button class="text-btn" data-story="all">${icon('time')}${t('View timeline','查看年表')}</button>
    </div>
    <div class="chapters">
      ${chapters.map(c=>`<button class="chapter" data-story="${c.id}" aria-haspopup="dialog">
        <img src="assets/${c.id}.webp" width="1536" height="1024" alt="">
        <span class="chapter-copy"><span class="chapter-date">${local(c.date)}</span><span class="chapter-title">${local(c.title)}</span></span><span class="go">${icon('expand')}</span>
      </button>`).join('')}
    </div>
    <div class="surname">
      <div class="one-name"><span lang="zh-Hant">譚</span><h3>${t('One character,<br>four spellings','同一個姓氏<br>四種英文拼法')}</h3></div>
      <dl>${surname.map(([name,en,cn])=>`<div><dt>${name}</dt><dd>${t(en,cn)}</dd></div>`).join('')}</dl>
    </div>
  </section>
  <section id="tree">
    <div class="wrap block">
      <div class="section-head">
        ${heading('Family tree','家族世系')}
        <div class="switch" role="group" aria-label="${t('Tree view','世系檢視')}">
          <button data-view="branches" aria-pressed="true" aria-controls="branches">${t('Six branches','六房分支')}</button>
          <button data-view="ancestry" aria-pressed="false" aria-controls="ancestry">${t('Generations 1–29','第一至二十九世')}</button>
        </div>
      </div>
      <p class="intro">${t('The Guangdong register traces one line from Youqian to Tam Pok Choi. His six sons begin the next generation.','廣東譜記載了從有虔公至璞才公的一脈世系。璞才公六子為第三十世，分為六房。')}</p>
      ${tree}
    </div>
  </section>
  <section id="poem">
    <div class="wrap block">
      ${heading('The generation poem','字輩詩')}
      <p class="intro">${t('Starting with generation 20, each character offers a shared name for one generation. Select a character to see its meaning and place in the family.','自第二十世起，詩中每一字代表一個輩分。點選詩中的字，可查看字義及其對應世代。')}</p>
      <div class="poem-layout">
        <div><div class="verse" aria-label="${t('Naming poem','字輩詩')}">${verseButtons}</div>
        <p class="translation">${t('May learning pass from one generation to the next. May the worthy and talented bring honor to the family, and may the line flourish.','願子孫世代相傳，好學有成，賢才輩出，家聲遠揚，世系昌隆。')}</p></div>
        <div class="poem-reading" id="poem-reading" aria-live="polite" aria-atomic="true">${verseNotes}</div>
      </div>
    </div>
  </section>
  <section class="wrap block sources" id="records">
    <div>${heading('Sources','文獻')}
      <p>${t('This public history draws on six family records and their 2026 English translations. It omits living relatives and private documents. The paintings are contemporary illustrations.','本網站依據六份家族文獻及其 2026 年英譯本整理而成，不公開在世親屬的個人資料或私人文件。山水圖為當代創作。')}</p>
    </div>
    <div class="records">${records.map(([en,cn,body,txt],i)=>`<details>
       <summary><span>0${i+1}</span>${t(en,cn)}${icon('plus')}</summary><p>${t(body,txt)}</p>
    </details>`).join('')}</div>
  </section>
</main>
<footer><div class="wrap">${brand}<span>${t('Branches of one tree share one spirit.','同氣連枝')}</span>
<a href="#home" class="text-btn">${t('Back to top','返回頁首')}${icon('up')}</a></div></footer>
<dialog id="timeline" aria-labelledby="timeline-title">
  <div class="timeline-bar"><h2 id="timeline-title">${t('Family timeline','家族年表')}</h2>
  <button class="close" aria-label="${t('Close','關閉')}" autofocus>${icon('close')}</button></div>
  <div class="timeline-body">${dates}</div>
</dialog>
</body>
</html>
`
}

for (const zh of [false,true]) {
  writeFileSync(new URL(zh?'../zh.html':'../index.html',import.meta.url), page(zh))
}
