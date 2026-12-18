import {firebaseConfig,vapidPublicKey} from './firebase.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import {getDatabase,ref,onValue} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js';
const app=initializeApp(firebaseConfig), db=getDatabase(app);
const $=id=>document.getElementById(id);
let data={regions:[]};
const region=$('region'),city=$('city');
function fillRegions(select){select.innerHTML='<option value="">Выберите регион</option>';data.regions.forEach(r=>select.add(new Option(r.name,r.name)))}
function fillCities(rSel,cSel){cSel.innerHTML='<option value="">Выберите город</option>';let r=data.regions.find(x=>x.name===rSel.value);(r?.cities||[]).forEach(c=>cSel.add(new Option(c,c)));cSel.disabled=!r}
fetch('./cities.json').then(r=>r.json()).then(d=>{data=d;fillRegions(region);fillRegions($('aRegion'))});
region.addEventListener('change',()=>{fillCities(region,city);$('saveCity').disabled=true});city.addEventListener('change',()=>$('saveCity').disabled=!city.value);
$('saveCity').onclick=()=>{localStorage.setItem('trevogaCity',JSON.stringify({region:region.value,city:city.value}));showHome()};
function showHome(){let v=JSON.parse(localStorage.getItem('trevogaCity')||'null');if(!v)return;$('setup').classList.add('hidden');$('home').classList.remove('hidden');$('currentCity').textContent=v.city+', '+v.region;listen(v.city)}
$('changeCity').onclick=()=>{$('home').classList.add('hidden');$('setup').classList.remove('hidden');let v=JSON.parse(localStorage.getItem('trevogaCity')||'{}');region.value=v.region||'';fillCities(region,city);city.value=v.city||''};
function listen(cityName){onValue(ref(db,'messages'),snap=>{let all=snap.val()||{};let items=Object.values(all).filter(x=>x.city===cityName&&x.status==='published').sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));$('messages').innerHTML='';if(!items.length){$('messages').innerHTML='<div class="empty">Пока сообщений нет.</div>';$('statusText').textContent='Нет опубликованных сообщений';return}$('statusText').textContent='Есть опубликованные информационные сообщения';items.forEach(x=>{let el=document.createElement('article');el.className='message';let h=document.createElement('b');h.textContent=x.title||x.category;let p=document.createElement('p');p.textContent=x.body||'';let s=document.createElement('small');s.textContent=new Date(x.createdAt||Date.now()).toLocaleString('ru-RU');el.append(h,p,s);if(x.source){let a=document.createElement('a');a.href=x.source;a.rel='noopener noreferrer';a.target='_blank';a.textContent='Источник';el.append(document.createElement('br'),a)}$('messages').append(el)})})}
$('enablePush').onclick=async()=>{if(!('Notification'in window)){ $('setupMsg').textContent='Этот браузер не поддерживает Web Push.';return}try{let p=await Notification.requestPermission();$('setupMsg').textContent=p==='granted'?'Разрешение получено. Для доставки PUSH требуется настроенный доверенный сервер.':'Разрешение не предоставлено.'}catch(e){$('setupMsg').textContent='Не удалось запросить разрешение.'}};
let deferred;$('install').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('install').classList.add('hidden')}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('install').classList.remove('hidden')});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
showHome();