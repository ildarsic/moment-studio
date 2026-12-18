const menu=document.querySelector('.main-nav'),toggle=document.querySelector('.menu-toggle');
function expand(open){
 menu.classList.toggle('open',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
 toggle.textContent=open?'×':'☰';
}
expand(false);
toggle.onclick=()=>expand(!menu.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
const filters=document.querySelectorAll('[data-filter]');
filters.forEach(btn=>btn.onclick=()=>{
 const category=btn.dataset.filter;
 filters.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});
 document.querySelectorAll('[data-category]').forEach(row=>{
   row.hidden=category!=='all' && row.dataset.category!==category;
 });
});
const photos=[...document.querySelectorAll('.gallery-grid img')];
if(photos.length){
 const d=document.createElement('dialog');document.body.append(d);
 d.innerHTML='<img src="images/18.jpg" alt=""><div><button aria-label="Назад">←</button><span></span><button aria-label="Далее">→</button><button aria-label="Закрыть">×</button></div>';
 let i=0;
 function show(n){
  i=(n+photos.length)%photos.length;
  d.firstChild.src=photos[i].src;d.firstChild.alt=photos[i].alt;
  d.querySelector('span').textContent=(i+1)+' / '+photos.length+' · '+photos[i].alt;
  if(!d.open)d.showModal();
 }
 photos.forEach((pic,k)=>{pic.tabIndex=0;pic.setAttribute('role','button');pic.onclick=()=>show(k);pic.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();show(k)}}});
 const [prev,next,close]=d.querySelectorAll('button');
 prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);close.onclick=()=>d.close();
 d.onkeydown=e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()};
}
const form=document.querySelector('#bookingForm');
if(form){
 const {date,phone,event}=form.elements,now=new Date();
 date.min=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 const id=new URLSearchParams(location.search).get('service');
 if(['1','2','3','4'].includes(id))event.value=id==='4'?'Аренда зала':event.options[+id].value;
 phone.oninput=()=>phone.setCustomValidity(/^[+0-9 ()-]+$/.test(phone.value)&&[10,11].includes(phone.value.replace(/\D/g,'').length)?'':'Введите 10 или 11 цифр');
 form.elements.namedItem('name').pattern='.*\\S.*';
 form.onsubmit=e=>{
  e.preventDefault();
  const content=['Момент · Заявка на съёмку',...Array.from(form.querySelectorAll('input,select'),el=>el.parentNode.firstChild.textContent+' — '+el.value),'Бронирование не подтверждено.'].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'}));
  a.download='Moment-'+date.value+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  document.querySelector('#formMessage').textContent='Заявка подготовлена для скачивания. Данные не отправлены в студию.';
 };
}

