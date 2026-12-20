const $ = (selector, root = document) => root.querySelector(selector);
const menu = $('.hamb');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('header').classList.toggle('expanded',open);
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) });
document.addEventListener('keydown', e => { if (e.key==='Escape') toggleMenu(false) });
const viewer=$('#viewer');
let stepPhoto=()=>{};
for(const gallery of document.querySelectorAll('.gallery')){
  const image=$('.zoom img',gallery), thumbs=Array.from(gallery.querySelectorAll('.thumbs button'));
  const rail=$('.thumbs',gallery);
  let current=0;
  function choose(i){
    current=(i+thumbs.length)%thumbs.length;
    const item=thumbs[current], target=$('img',item);
    thumbs.forEach(t=>t.setAttribute('aria-pressed',String(item===t)));
    image.src=target.src;
    image.alt=target.alt;
    rail.scrollLeft=item.offsetLeft-(rail.clientWidth-item.offsetWidth)/2;
    if(viewer.open) show();
  }
  function show(){
    $('img',viewer).src=image.src;
    $('img',viewer).alt=image.alt;
    $('div',viewer).textContent=gallery.getAttribute('aria-label')+'  /  '+(current+1)+' из '+thumbs.length+'  ·  '+$('img',thumbs[current]).alt;
  }
  thumbs.forEach((b,i)=>b.onclick=()=>choose(i));
  $('.prev',gallery).onclick=()=>choose(current-1);
  $('.next',gallery).onclick=()=>choose(current+1);
  $('.zoom',gallery).onclick=()=>{stepPhoto=n=>choose(current+n);show();viewer.showModal()};
}
$('.prev',viewer).onclick=()=>stepPhoto(-1);
$('.next',viewer).onclick=()=>stepPhoto(1);
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft') stepPhoto(-1);
 if(e.key==='ArrowRight') stepPhoto(1);
});
let startX;
viewer.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
viewer.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-startX;
 if(Math.abs(dx)>55)stepPhoto(dx<0?1:-1);
},{passive:true});
const video=$('video'),clips=Array.from(document.querySelectorAll('[data-video]'));
let selected=-1;
function playClip(index, start=true){
 const clip=clips[index];
 if(selected!==index){
   selected=index;
   clips.forEach(c=>c.setAttribute('aria-pressed',String(c===clip)));
   video.poster=$('img',clip).src;
   clip.dataset.video=localAsset(clip.dataset.video); video.src=clip.dataset.video;
   video.setAttribute('aria-label',$('b',clip).textContent);
   $('#now').textContent=$('small',clip).textContent+' · '+$('b',clip).textContent;
   $('#saveVideo').href=clip.dataset.video;
   $('#saveVideo').download=['W2419-overview','W2419-mount','W2335-mini','W2338-max','W2419-boat'][index]+'.mp4';
   video.classList.toggle('portrait',index>=2);
 }
 if(start)video.play().catch(()=>{});
}
clips.forEach((c,i)=>c.onclick=()=>{
 playClip(i);
 if(window.innerWidth<900)video.scrollIntoView({block:'center'});
});
for(const b of document.querySelectorAll('[data-play]')) b.onclick=()=>playClip(Number(b.dataset.play));
playClip(0,false);
$('#specs').onclick=()=>{$('#compare').open=true};
$('.print').onclick=()=>window.print();
const shop=$('#shop');
const variants=[
  {name:'Mini Mover 3',sku:'W2335',ozon:'https://www.ozon.ru/product/podkatnoe-koleso-elektricheskoe-muver-novawinch-dlya-pritsepa-12v-3230018395/',slug:'w2335-minimover-elektricheskoe-podkatnoe-koleso-12v-dlya-pritsepa'},
  {name:'Mini Mover 3 Plus',sku:'W2419',ozon:'https://www.ozon.ru/product/elektricheskoe-podkatnoe-koleso-muver-dlya-kempinga-povorotnoe-4567347885/',slug:'w2419-minimover-elektricheskoe-podkatnoe-koleso-12v-s-podemom-pri-transportirovke'},
  {name:'MAX Mover',sku:'W2338',slug:'w2338-elektricheskoe-podkatnoe-koleso-dlya-pritsepa-max-mov'}
];
let active=0;
function selectModel(index) {
  active=index;
  const v=variants[index];
  shop.querySelectorAll('[data-id]').forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
  $('.selection img').src=document.querySelectorAll('.thumbs button:first-child img')[index].src;
  $('.selection b').textContent=v.name;
  $('.selection span').textContent='Артикул '+v.sku;
  $('.direct').href='https://winches.ru/catalog/elektrooborudovanie-dopolnitelnoe/'+v.slug+'/';
  const market=$('.ozon',shop);
  $('.markets',shop).style.display=v.ozon?'flex':'none';
  if(v.ozon)market.href=v.ozon;
  else market.removeAttribute('href');
  $('.stock',shop).textContent=v.ozon
    ? 'Актуальные цены, наличие и условия доставки смотрите в карточке товара.'
    : 'Проверьте наличие MAX Mover в карточке на Winches.ru. Если товара нет на складе, там можно оставить заявку.';
}
for (const tab of shop.querySelectorAll('[data-id]')) tab.onclick=()=>selectModel(Number(tab.dataset.id));
for (const button of document.querySelectorAll('[data-buy]')) button.onclick=()=>{
  selectModel(button.dataset.buy===''?active:Number(button.dataset.buy));
  shop.showModal();
};
for(const box of [viewer,shop]){
 $('.close',box).onclick=()=>box.close();
 box.addEventListener('click', e=>{
   if(e.target!==box)return;
   const r=box.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
 });
}
// Local copies use Blob URLs for larger embedded downloads and video seeking.
function localAsset(value) {
 if(!value.startsWith('data:'))return value;
 const i=value.indexOf(','), bytes=atob(value.slice(i+1));
 const array=new Uint8Array(bytes.length);
 for(let k=0;k<bytes.length;k++)array[k]=bytes.charCodeAt(k);
 return URL.createObjectURL(new Blob([array],{type:value.slice(5,value.indexOf(';'))}));
}
for(const link of document.querySelectorAll('[download]')){
 if(link.id==='saveVideo')continue;
 link.addEventListener('click',()=>{link.href=localAsset(link.href)});
}
