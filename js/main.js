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

function carousel(id,items){
 const el=document.getElementById(id);if(!el)return;
 const photo=el.querySelector('.studio-image'),ctrl=document.createElement('div');
 ctrl.className='controls';ctrl.innerHTML='<button aria-label="Назад">←</button><span></span><button aria-label="Вперёд">→</button><button aria-label="Пауза">Ⅱ</button>';
 el.querySelector('.studio-copy').append(ctrl);
 const [prev,num,next,pause]=ctrl.children;
 let pos=0,timer;
 function draw(n){
 pos=(n+items.length)%items.length;
 const [img,title,desc,cost]=items[pos];
 photo.style.backgroundImage='url(images/'+img+'.jpg)';
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)photo.animate([{opacity:.35},{opacity:1}],{duration:650});
 el.querySelector('h2').textContent=title;el.querySelector('.desc').textContent=desc;el.querySelector('strong').textContent=cost;
 num.textContent=(pos+1)+' / '+items.length;
 }
 function play(on){clearInterval(timer);timer=on?setInterval(()=>draw(pos+1),5500):null;pause.textContent=on?'Ⅱ':'▶';pause.setAttribute('aria-label',on?'Пауза':'Воспроизвести')}
 prev.onclick=()=>{play(false);draw(pos-1)};next.onclick=()=>{play(false);draw(pos+1)};pause.onclick=()=>play(!timer);
 draw(0);play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
carousel('rooms',[[7,'Лофт','45 м² · Высокие окна, тёмные стены и выразительные тени.','2 000 ₽ / час'],[9,'Минимал','38 м² · Светлое пространство для съёмки с естественным светом.','1 800 ₽ / час'],[8,'Гостиная','52 м² · Мягкая мебель и тёплые оттенки для семейных кадров.','2 200 ₽ / час']]);
carousel('works',[[25,'На пленэре','Солнце, ветер и движение в кадре.','01   /   НА ПРИРОДЕ'],[18,'Портрет','Один источник света и тёмный фон.','02   /   СТУДИЯ'],[11,'Вечер','Репортаж с праздника в кругу друзей.','03   /   СОБЫТИЯ']]);
if(form){
 const hall=form.elements.studio,kind=form.elements.event;
 kind.onchange=()=>hall.required=kind.value==='Аренда зала';kind.onchange();
 if(location.origin==='http://127.0.0.1:3186'){
 const msg=document.querySelector('#formMessage'),submit=form.querySelector('[type=submit]');
 submit.textContent='Отправить заявку';msg.textContent='Данные сохраняются в локальной базе на этом компьютере.';
 form.onsubmit=async e=>{
 e.preventDefault();submit.disabled=true;
 const body=Object.fromEntries(new FormData(form));body.studio_id=Number(body.studio)||null;
 try{const r=await fetch('/api/applications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await r.json();msg.textContent=r.ok?'Заявка № '+data.id+' сохранена. Ожидает подтверждения.':data.error;
 if(r.ok){form.reset();kind.onchange()}
 }catch{msg.textContent='Сервер недоступен. Проверьте запуск приложения.'}finally{submit.disabled=false}
 };
 }
}
