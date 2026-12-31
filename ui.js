(()=>{
  const page=location.pathname.split('/').pop()||'index.html'
  const english=document.documentElement.lang==='en'
  const label=(ru,en)=>english?en:ru
  const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M4 21V4H16V21M16 10H21V21H3M8 9H12M8 14H12','M5 2H19V22H5ZM9 7H15M9 12H10M14 12H15M9 17H10M14 17H15','M12 3V16M7 11L12 16L17 11M4 16V21H20V16','M21 13A9 9 0 1 1 11 3A8 8 0 0 0 21 13Z','M6 9V3H18V9M6 17H3V9H21V17H18M6 14H18V21H6Z']
  const icon=i=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'
  const nav=document.createElement('nav')
  nav.className='dock'
  const demo=page==='index.html'
  const pages=['index.html?lang='+label('ru','en'),...['owner','calc'].map(x=>x+label('.html','.en.html'))]
  nav.innerHTML=pages.map((url,i)=>'<a href="'+url+'" '+(url.split('?')[0]===page?'aria-current="page"':'')+'>'+icon(i)+label(['Демо','Портфель','Расчёт'][i],['Demo','Portfolio','Calculator'][i])+'</a>').join('')+
    '<button id="install">'+icon(3)+label('Установить','Install')+'</button><button id="mode">'+icon(4)+label('Тема','Theme')+'</button>'
  document.body.append(nav)
  const mode=nav.querySelector('#mode')
  const theme=value=>{
    document.documentElement.dataset.theme=value
    mode.setAttribute('aria-pressed',String(value==='dark'))
    mode.title=label('Тёмная тема','Dark theme')
  }
  let saved
  try{saved=localStorage.getItem('ao-theme')}catch{}
  theme(saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))
  mode.onclick=()=>{
    const next=document.documentElement.dataset.theme==='dark'?'light':'dark'
    theme(next);try{localStorage.setItem('ao-theme',next)}catch{}
  }
  let prompt
  addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event})
  const help=document.createElement('dialog')
  help.className='help'
  help.setAttribute('aria-label',label('Установка','Installation'))
  help.innerHTML='<h2>Arenda Open</h2><p></p><p>'+label('iPhone или iPad — откройте в Safari, нажмите «Поделиться», затем «На экран Домой».','On iOS, open in Safari and select Share → Add to Home Screen.')+'</p><p>'+label('Android или компьютер — в меню браузера выберите установку приложения, если она доступна. Перед сменой браузера сохраните копию портфеля.','Android or desktop — choose Install app in the browser menu if available. Back up your portfolio before switching browsers.')+'</p><button>OK</button>'
  help.querySelector('button').onclick=()=>help.close()
  nav.querySelector('#install').onclick=async()=>{
    if(prompt){const event=prompt;prompt=null;await event.prompt();return}
    if(!help.isConnected)document.body.append(help)
    help.querySelector('p').textContent=location.protocol==='file:'?label('Для установки откройте сайт через HTTPS.','Open the HTTPS site to install.'):navigator.serviceWorker?.controller?label('Интерфейс доступен без сети.','Offline interface ready.'):label('Для первой загрузки нужен интернет.','Connect for the first visit.')
    help.showModal()
  }
  if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
  if(!page.startsWith('calc')){
    const print=document.createElement('button')
    print.className='report'
    print.innerHTML=icon(5)+' PDF'
    print.onclick=()=>window.print()
    document.querySelector(demo?'header nav':'header').append(print)
  }
})()
