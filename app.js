const shots = [
  {file:'1-1',title:'У воды',category:'portrait',label:'Портрет',alt:'Чёрно-белый портрет у воды с поднятыми руками'},
  {file:'2-1',title:'На ступенях',category:'editorial',label:'Editorial',alt:'Портрет в кожаной куртке и очках на ступенях'},
  {file:'3-1',title:'У озера',category:'portrait',label:'Портрет',alt:'Чёрно-белый портрет в светлом платье у озера'},
  {file:'1-2',title:'Свет на воде',category:'portrait',label:'Портрет',alt:'Чёрно-белый кадр с руками над головой у воды'},
  {file:'2-3',title:'Городской образ',category:'editorial',label:'Editorial',alt:'Портрет в очках с бокалом у каменной стены'},
  {file:'3-2',title:'Ветер',category:'portrait',label:'Портрет',alt:'Портрет у воды, лицо прикрыто рукавом'},
  {file:'2-2',title:'Детали образа',category:'editorial',label:'Editorial',alt:'Детали одежды и бокал на ступенях'},
  {file:'3-3',title:'В движении',category:'portrait',label:'Портрет',alt:'Размытый портрет в движении на фоне воды'},
  {file:'3-4',title:'На берегу',category:'portrait',label:'Портрет',alt:'Чёрно-белый кадр девушки на берегу'},
  {file:'post-7-1',title:'Городская геометрия',category:'editorial',label:'Editorial',alt:'Девушка в светлом образе у фасада с деревянными рейками'},
  {file:'post-7-2',title:'Поворот у стены',category:'editorial',label:'Editorial',alt:'Портрет девушки в очках вполоборота у деревянного фасада'},
  {file:'post-8-1',title:'За кадром',category:'portrait',label:'Портрет',alt:'Чёрно-белый кадр девушки с кудрявыми волосами и камерой со спины'},
  {file:'post-8-2',title:'Камера у воды',category:'portrait',label:'Портрет',alt:'Чёрно-белый кадр девушки с камерой на каменистом берегу'},
  {file:'post-17-1',title:'Под облачным небом',category:'couple',label:'Love story',alt:'Пара у деревянной ограды в поле под облачным небом'},
  {file:'post-17-2',title:'Вместе в поле',category:'couple',label:'Love story',alt:'Пара рядом у ограды на фоне вечернего неба с букетом'}
].map(shot=>({...shot,src:'assets/web/instagram-'+shot.file+'.jpg'}));
const heroShots=shots.slice(0,6);
const $ = s => document.querySelector(s);
let slide=0, slideTimer, visibleShots=shots, lightIndex=0, lastFocus;
const hero=$('#hero-image');
const slideDuration=5000;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let autoTimer, lightboxShots=shots;
function restartZoom(){
  hero.classList.remove('is-zooming');
  if(reducedMotion.matches)return;
  void hero.offsetWidth;
  hero.classList.add('is-zooming');
}
function scheduleSlide(){
  clearTimeout(autoTimer);
  if(!document.hidden && !reducedMotion.matches && !$('#lightbox')?.open){
    autoTimer=setTimeout(()=>showSlide(slide+1),slideDuration);
  }
}
function showSlide(index) {
  slide=(index+heroShots.length)%heroShots.length;
  const shot=heroShots[slide];
  clearTimeout(slideTimer);
  hero.classList.remove('is-zooming');
  hero.classList.add('changing');
  slideTimer=setTimeout(()=>{
    hero.src=shot.src; hero.alt=shot.alt;
    hero.setAttribute('aria-label','Открыть фотографию: '+shot.title);
    $('#slide-count').textContent=String(slide+1).padStart(2,'0')+' / '+String(heroShots.length).padStart(2,'0');
    $('#slide-title').textContent=shot.title;
    hero.classList.remove('changing');
    restartZoom();
  },140);
  scheduleSlide();
}
$('#prev').addEventListener('click',()=>showSlide(slide-1));
$('#next').addEventListener('click',()=>showSlide(slide+1));
document.addEventListener('visibilitychange',()=>{
  clearTimeout(autoTimer);
  hero.classList.remove('is-zooming');
  if(!document.hidden){restartZoom();scheduleSlide()}
});
reducedMotion.addEventListener('change',()=>{
  clearTimeout(autoTimer);
  restartZoom();
  scheduleSlide();
});
restartZoom();
scheduleSlide();
shots.forEach(s=>{const img=new Image();img.src=s.src});
const gallery=$('#gallery'), dialog=$('#lightbox');
function renderGallery(filter='all') {
  visibleShots=filter==='all'?shots:shots.filter(s=>s.category===filter);
  gallery.replaceChildren();
  visibleShots.forEach((shot,index)=>{
    const card=document.createElement('button');
    card.className='gallery-card'; card.setAttribute('aria-label','Открыть кадр: '+shot.title);
    const img=document.createElement('img');img.src=shot.src;img.alt=shot.alt;img.loading='lazy';
    const wrap=document.createElement('span');wrap.className='image-wrap';wrap.append(img);
    const caption=document.createElement('span');caption.className='card-caption';
    const title=document.createElement('strong');title.textContent=shot.title;
    const label=document.createElement('small');label.textContent=shot.label;
    caption.append(title,label);card.append(wrap,caption);
    card.addEventListener('click',()=>{lastFocus=card;lightboxShots=visibleShots;lightIndex=index;openLightbox()});
    gallery.append(card);
  });
}
function openLightbox(){
  clearTimeout(autoTimer);
  updateLightbox();
  dialog.showModal();
}
function openHeroPhoto(){
  lastFocus=hero;
  lightboxShots=heroShots;
  lightIndex=slide;
  openLightbox();
}
hero.addEventListener('click',openHeroPhoto);
hero.addEventListener('keydown',e=>{
  if(e.key==='Enter' || e.key===' '){e.preventDefault();openHeroPhoto()}
});
function updateLightbox(){
  const shot=lightboxShots[lightIndex];
  $('#lightbox-image').src=shot.src;$('#lightbox-image').alt=shot.alt;
  $('#lb-caption').textContent=shot.title+' · '+(lightIndex+1)+' / '+lightboxShots.length;
}
function stepLightbox(d){lightIndex=(lightIndex+d+lightboxShots.length)%lightboxShots.length;updateLightbox()}
$('#lb-prev').addEventListener('click',()=>stepLightbox(-1));
$('#lb-next').addEventListener('click',()=>stepLightbox(1));
$('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{lastFocus?.focus();scheduleSlide()});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')stepLightbox(-1);if(e.key==='ArrowRight')stepLightbox(1)});
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});
  renderGallery(button.dataset.filter);
}));
renderGallery();
const menu=$('.menu-toggle'), mobile=$('#mobile-menu'), backdrop=$('#menu-backdrop');
let menuHideTimer, menuFrame;
function closeMenu(){
  cancelAnimationFrame(menuFrame);
  clearTimeout(menuHideTimer);
  menu.setAttribute('aria-expanded','false');
  menu.setAttribute('aria-label','Открыть меню');
  mobile.inert=true;
  mobile.classList.remove('is-open');
  backdrop.classList.remove('is-open');
  menuHideTimer=setTimeout(()=>{
    mobile.hidden=true;
    backdrop.hidden=true;
  },240);
}
function openMenu(){
  clearTimeout(menuHideTimer);
  menu.setAttribute('aria-expanded','true');
  menu.setAttribute('aria-label','Закрыть меню');
  mobile.hidden=false;
  mobile.inert=false;
  backdrop.hidden=false;
  menuFrame=requestAnimationFrame(()=>{
    menuFrame=requestAnimationFrame(()=>{
      mobile.classList.add('is-open');
      backdrop.classList.add('is-open');
    });
  });
}
menu.addEventListener('click',()=>{
  if(menu.getAttribute('aria-expanded')==='true')closeMenu();
  else openMenu();
});
backdrop.addEventListener('click',closeMenu);
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
});
window.addEventListener('resize',()=>{if(innerWidth>720)closeMenu()});

// Preserve vertical scrolling while detecting horizontal touch gestures.
function enableSwipe(element, onSwipe){
  let start=null;
  element.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){start=null;return}
    start={x:e.touches[0].clientX,y:e.touches[0].clientY};
  },{passive:true});
  element.addEventListener('touchend',e=>{
    if(!start || !e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-start.x;
    const dy=e.changedTouches[0].clientY-start.y;
    start=null;
    if(Math.abs(dx)>=45 && Math.abs(dx)>Math.abs(dy)*1.3)onSwipe(dx<0?1:-1);
  },{passive:true});
  element.addEventListener('touchcancel',()=>{start=null},{passive:true});
}
enableSwipe($('.hero-visual'),direction=>showSlide(slide+direction));
enableSwipe(dialog,direction=>stepLightbox(direction));
document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{
  $('#booking .booking-actions p').textContent='Интересует «'+a.dataset.service+'»? Напишите в WhatsApp, чтобы обсудить детали.';
}));
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.documentElement.classList.add('js-motion');
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}
  }),{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}

// Hide the sticky header while scrolling down on small screens.
(() => {
  const header = document.querySelector('.header');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileViewport = window.matchMedia('(max-width: 720px)');
  if (!header) return;
  let lastY = Math.max(0, window.scrollY);
  let direction = 0, distance = 0, pending = false;
  function showHeader() {
    header.classList.remove('header-scroll-hidden');
  }
  function updateHeader() {
    pending = false;
    const y = Math.max(0, window.scrollY);
    const delta = y - lastY;
    lastY = y;
    if (!mobileViewport.matches || y < 24 || menuButton?.getAttribute('aria-expanded') === 'true') {
      showHeader();
      direction = distance = 0;
      return;
    }
    if (!delta) return;
    const nextDirection = Math.sign(delta);
    if (nextDirection !== direction) { direction = nextDirection; distance = 0; }
    distance += Math.abs(delta);
    if (direction > 0 && distance >= 16 && y > header.offsetHeight + 20) {
      header.classList.add('header-scroll-hidden');
    } else if (direction < 0 && distance >= 8) {
      showHeader();
    }
  }
  window.addEventListener('scroll', () => {
    if (!pending) { pending = true; window.requestAnimationFrame(updateHeader); }
  }, {passive:true});
  mobileViewport.addEventListener('change', () => {
    showHeader(); lastY = Math.max(0, window.scrollY); direction = distance = 0;
  });
  header.addEventListener('focusin', showHeader);
  menuButton?.addEventListener('click', showHeader);
})();
