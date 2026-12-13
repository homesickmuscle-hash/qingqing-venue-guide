'use strict';
const {snapshot,offlineAnswer,lens,flow}=window.venue;
const {items,channels}=snapshot.catalog;
const $=q=>document.querySelector(q);
const all=q=>Array.from(document.querySelectorAll(q));
function make(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn){const b=make('button',text);b.type='button';b.onclick=fn;return b}
function anchor(text,url,cls){const a=make('a',text,cls);a.href=url;return a}
function asset(src){return './'+src.replace(/^\//,'')}
function pic(src,alt){const p=new Image();p.alt=alt||'';p.loading='lazy';p.decoding='async';p.src=asset(src);return p}
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const favorites=new Set(read('qingqing-favorites',[]));
const findItem=id=>items.find(s=>s.id===id);
const safestate=s=>s.phase==='paused'?'stopped':'ready';
// One transparent sheet shared by the project list and saved projects.
const iconOrder=items.map(s=>s.id).sort();
const sheetURL=asset('assets/fast/projects.webp');
function projectIcon(id){
 const i=iconOrder.indexOf(id),cols=5,rows=Math.ceil(iconOrder.length/cols);
 const box=make('span',null,'projectIcon'),im=new Image();
 im.alt='';im.loading='eager';im.decoding='sync';im.fetchPriority='low';
 im.style.cssText='width:'+(cols*100)+'%;height:'+(rows*100)+'%;left:'+(-100*(i%cols))+'%;top:'+(-100*Math.floor(i/cols))+'%';
 im.onerror=()=>{im.onerror=null;im.removeAttribute('style');im.src=asset('assets/plush/'+id+'.webp')};
 im.src=sheetURL;box.append(im);return box;
}


function tile(item){const b=button('',()=>openDetail(item.id));b.className='card '+safestate(item);b.append(projectIcon(item.id),make('strong',item.name),make('span',item.floor+' · '+item.category,'cardCategory'),make('small',item.status,'stateBadge'));return b}
function directory(){const q=$('#find').value.trim().toLowerCase(),floor=$('#floor').value,phase=$('#phase').value;
 const list=items.filter(s=>(floor==='全部楼层'||floor===s.floor)&&(phase==='全部状态'||(phase==='暂停')===(s.phase==='paused'))&&q.split(/\s+/).every(word=>(s.floor+s.name+s.category).toLowerCase().includes(word)));
 $('#cards').replaceChildren(...list.map(tile));$('#match').textContent=list.length?'共 '+list.length+(isDemo()?' 处 · 含本机模拟变更':' 处 · 走访记录 2026.12.05'):'没有符合条件的项目';}
function saved(){const list=items.filter(s=>favorites.has(s.id));$('#savedCount').textContent=list.length+' 处';$('#saved').replaceChildren(...(list.length?list.map(tile):[make('p','在项目详情里收藏孩子想玩的项目。')]))}
function openDialog(){const dlg=$('#detail');if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}dlg.scrollTop=0;autoplay()}
function closeDialog(){const dlg=$('#detail');if(dlg.close)dlg.close();else dlg.removeAttribute('open')}
function coverSource(id){return 'assets/covers/'+id+'.jpg'}
function openDetail(id){const s=findItem(id),info=snapshot.details[id];if(!s||!info)return;
 const root=$('#detailBody'),caption=make('small',s.floor+' · '+s.status+(s.demo?' · 本机模拟':' · 走访记录 '+s.checked));root.dataset.station=id;root.replaceChildren(make('h2',s.name),caption);
 const media=info.photos?.filter(p=>p.asset)||[];const first=media[0]||{asset:'/assets/plush/'+id+'.webp',caption:'场馆毛绒形象 · 项目示意'};
 const fig=make('figure'),im=pic(coverSource(id),s.name);
 im.onerror=()=>{im.onerror=null;im.src=asset(first.asset)};
 const captions={baseball:'AI 场景示意 · 根据走访时大屏未亮的情况绘制',swimming:'走访实拍 · 一楼“游泳”标牌旁的两条展艇',boxing:'走访实拍 · 互动拳击设备与显示屏',climbing:'走访实拍 · 室内攀岩区'};im.className='photo';fig.append(im,make('figcaption',captions[id]||first.caption));root.append(fig,make('p',id==='swimming'?'一楼标牌写着“游泳”，现场陈列两条艇。':info.intro),make('p',(s.demo?'12 月 5 日现场记录　':'')+info.observation));
 const fav=button(favorites.has(id)?'移出想玩清单':'加入想玩清单',()=>{if(favorites.has(id))favorites.delete(id);else favorites.add(id);write('qingqing-favorites',[...favorites]);saved();openDetail(id)});root.append(fav);openDialog()}
function contact(target){const box=make('div',null,'contactBox');box.append(make('h2','联系场馆'),make('p','杨浦区长海路 435 号 · 长海医院对面'),anchor('致电 021-33966063','tel:02133966063'));const detail=make('details');detail.append(make('summary','查看微信客服二维码'),pic('/assets/visit/service-qr.png','青青成长场馆客服二维码'));box.append(detail);target.append(box)}
all('.contact').forEach(contact);$('.close').onclick=closeDialog;$('#detail').onclick=e=>{if(e.target===$('#detail'))closeDialog()};$('#detail').addEventListener('close',()=>autoplay());
function links(root){for(const id of ['dp','mt']){const c=channels.find(k=>k.id===id);if(!c)continue;
 if(c.url){const a=anchor('大众点评门店',c.url,'primary');a.target='_blank';a.rel='noopener noreferrer';root.append(a)}
 else {root.append(button('复制美团门店口令',async()=>{let ok=false;try{await navigator.clipboard.writeText(c.short_link);ok=true}catch{}
 const fb=make('p',ok?'口令已复制，粘贴到微信对话后点开即可。':'长按复制口令，在微信里点开美团门店。','feedback');if(!ok)fb.append(make('span',' '+c.short_link));let next=root.nextElementSibling;if(next?.classList.contains('feedback'))next.remove();root.after(fb)}))}}}
links($('.purchase'));
const key='qingqing-repair-demo';
const initial=new Map(items.map(s=>[s.id,{phase:s.phase,status:s.status}]));
function loadDemo(){
 const data=read(key,{});
 return Object.fromEntries(items.filter(s=>[0,1,2].includes(data?.[s.id])).map(s=>[s.id,data[s.id]]))
}
let demo=loadDemo();
const isDemo=()=>Object.keys(demo).length>0;
function syncStatus(){
 for(const item of items){
   const n=demo[item.id];
   Object.assign(item,initial.get(item.id),{demo:n!==undefined});
   if(item.demo){
     item.phase=n===0?'ready':'paused';
     item.status=n===0?'开放':'暂停体验';
   }
 }
 $('header span').textContent=isDemo()?'本机模拟中':'网页版';
 const stops=items.filter(s=>s.phase==='paused');
 $('#stopLabel').textContent=(isDemo()?'模拟暂停':'走访时暂停')+' · '+stops.length+' 处';
 $('#stops').replaceChildren(...stops.map(s=>button(s.name,()=>openDetail(s.id))));
 $('#stopInfo').textContent=isDemo()?'仅演示本机变更，未核验今天的情况。可在「我的」还原。':'2026 年 12 月 5 日走访记录，当天开放情况请向门店确认。';
}
syncStatus();
// Both copies use the WeChat prototype's own chart renderer and its offline data.
const points=flow.history,chart=window.venue.plot;
function preferred(which){
 let best=-1;
 points.forEach((p,i)=>{
  if(p.days<2||p.mean==null)return;
  if(best<0||(which==='quiet'?p.mean<points[best].mean:p.mean>points[best].mean))best=i;
 });
 return best<0?Math.max(0,points.findIndex(p=>p.days>0)):best;
}
let selected=preferred('quiet'),preference='quiet';
const flowCopies=[];
function selectPoint(i,pref=''){
 selected=Math.max(0,Math.min(i,points.length-1));preference=pref;
 flowCopies.forEach(f=>f.update());
}
function mountFlow(root){
 const week='周'+'日一二三四五六'[new Date(flow.day+'T00:00:00Z').getUTCDay()];
 root.classList.add('flow');
 root.innerHTML='<div class="heading"><span class="title">预计在馆体验人数</span><span class="source">离线模拟样例</span></div>'+
  '<div class="reading"><span class="number"></span><span>人</span><span class="stamp"></span></div>'+
  '<div class="foot">每张亲子券核销时计入 1 名儿童，核销满 3 小时自动移出。陪同家长不计入。</div>'+
  '<button class="toggle" aria-expanded="true"><span></span><span class="action">收起 ↑</span></button>'+
  '<div class="history"><div class="switch"><button data-pref="quiet">人少时段</button><button data-pref="lively">热闹时段</button></div>'+
  '<div class="selection"><span class="time"></span><span class="mean"></span><span class="sample"></span></div>'+
  '<div class="area" role="slider" tabindex="0" aria-label="分时预计客流，左右滑动查看平均人数" aria-valuemin="0">'+
  '<img class="areaImage" draggable="false" alt=""><i class="timeMarker"></i></div><div class="caption"></div></div>';
 const get=s=>root.querySelector(s),area=get('.area'),marker=get('.timeMarker'),plot=get('.areaImage');
 const opts=Array.from(root.querySelectorAll('[data-pref]'));
 const toggle=get('.toggle'),history=get('.history');
 area.setAttribute('aria-valuemax',points.length-1);
 get('.number').textContent=flow.count;
 get('.stamp').textContent=flow.day.slice(5).replace('-','月')+'日　截至 '+flow.updated;
 get('.toggle span').textContent=week+'客流走势';
 get('.caption').textContent='过去四周的'+week+'，每 '+flow.step+' 分钟取样。左右滑动查看人数。';
 let width=0,height=0,drag=null;
 function update(){
  const p=points[selected];
  get('.time').textContent=p.time;
  get('.mean').textContent=p.days?'平均 '+p.mean+' 人':'暂无记录';
  get('.sample').textContent=p.days?p.days+' 天记录':'';
  opts.forEach(b=>{const on=b.dataset.pref===preference;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  area.setAttribute('aria-valuenow',selected);
  area.setAttribute('aria-valuetext',p.time+' '+get('.mean').textContent);
  marker.hidden=!p.days;
  const pos=chart.left+(width-chart.left-chart.right)*(points.length===1 ? .5 : selected/(points.length-1));
  marker.style.left=pos+'px';
 }
 function draw(){
  const w=area.clientWidth,h=area.clientHeight;
  if(!w||!h)return;
  if(w!==width||h!==height){
   width=w;height=h;plot.src=chart.areaChart(points,w,h);
  }
  update();
 }
 toggle.onclick=()=>{
  history.hidden=!history.hidden;
  toggle.setAttribute('aria-expanded',String(!history.hidden));
  get('.action').textContent=history.hidden?'展开 ↓':'收起 ↑';
  if(!history.hidden)draw();
 };
 opts.forEach(b=>b.onclick=()=>selectPoint(preferred(b.dataset.pref),b.dataset.pref));
 function inspect(x){
  const t=(x-area.getBoundingClientRect().left-chart.left)/(width-chart.left-chart.right);
  selectPoint(Math.round(t*(points.length-1)));
 }
 area.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  area.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 area.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.direction){
   const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
   if(Math.max(dx,dy)<5)return;
   drag.direction=dx>dy?'horizontal':'vertical';
  }
  if(drag.direction==='horizontal')inspect(e.clientX);
 };
 area.onpointerup=e=>{
  if(drag&&drag.id===e.pointerId&&drag.direction!=='vertical')inspect(e.clientX);
  drag=null;
 };
 area.onlostpointercapture=area.onpointercancel=()=>{drag=null};
 area.onkeydown=e=>{
  const map={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:points.length-1};
  if(Object.prototype.hasOwnProperty.call(map,e.key)){e.preventDefault();selectPoint(map[e.key])}
 };
 const item={draw,update};flowCopies.push(item);
 if('ResizeObserver'in window)new ResizeObserver(draw).observe(area);
 else window.addEventListener('resize',draw);
 draw();
}
mountFlow($('#homeFlow'));mountFlow($('#flow'));


const examples=['39.9 元的券包含几个项目？','这张券能玩飞碟吗？','二楼有哪些运动项目？','怎么买票？'];let context=[];
function ask(q){q=q.trim();if(!q)return;const self=make('div',null,'bubble self');self.append(make('div','我','author'),make('p',q));const response=make('div',null,'bubble'),author=make('div',null,'author');author.append(pic('/assets/plush/facade.webp',''),make('span','青青'));response.append(author);
 const answer=offlineAnswer(q,context);self.querySelector('.author').append(make('i',null,'me'));author.append(make('small',answer.mode||'场馆资料'));$('#suggest').hidden=true;$('.askHead h1').textContent='和青青聊聊';$('.askHead').classList.add('talking');$('#q').placeholder='继续问…';if(isDemo()){response.append(make('small','设备状态含本机模拟变更'));answer.sources=answer.sources.map(src=>src.startsWith('走访项目目录')?'本机演示目录':src);answer.paragraphs=answer.paragraphs.map(line=>line.replace('走访目录中','演示目录中'))}context=answer.context||[];for(const p of answer.paragraphs)response.append(make('p',p));
 if(answer.purchase){const row=make('div',null,'actions');response.append(row);links(row)}
 if(answer.projects?.length){const row=make('div',null,'chips');row.append(...answer.projects.map(s=>button(s.name,()=>openDetail(s.id))));response.append(row)}
 if(answer.flow)response.append(anchor('查看分时客流','#tickets/flow'));if(answer.needsContact){contact(response);response.querySelector('details').open=true}
 response.append(make('small',(answer.sources||[]).join(' · ')));$('#chat').append(self,response);$('#q').value='';requestAnimationFrame(()=>self.scrollIntoView({block:'start'}));}
$('#suggest').append(...examples.map(e=>button(e,()=>ask(e))));$('#askForm').onsubmit=e=>{e.preventDefault();ask($('#q').value)};
$('#find').oninput=directory;$('#floor').onchange=directory;$('#phase').onchange=directory;directory();saved();
const desk=$('#desk'),select=make('select');
select.setAttribute('aria-label','演示设备');
items.forEach(s=>{const o=make('option',s.floor+' · '+s.name);o.value=s.id;select.append(o)});
const stepOf=id=>demo[id]??(initial.get(id).phase==='paused'?1:0);
const status=make('p'),summary=make('small');
status.setAttribute('role','status');
function refreshDemo(){
 syncStatus();directory();saved();renderDesk();homeStatus();if(spot.firstChild)cover(slide);
 if($('#detail').open && $('#detailBody').dataset.station)openDetail($('#detailBody').dataset.station);
 if($('#chat').childElementCount){
   $('#chat').replaceChildren(make('small','设备记录已更新，请重新查询。'));
   context=[];
 }
}
function saveDemo(){write(key,demo);refreshDemo()}
const advance=button('',()=>{const id=select.value;demo[id]=(stepOf(id)+1)%3;saveDemo()});
const reset=button('还原 12 月 5 日走访记录',()=>{demo={};saveDemo()});
reset.className='restore';
desk.append(select,status,advance,summary,reset);
function renderDesk(){
 const step=stepOf(select.value);
 status.textContent='模拟状态 · '+['开放','暂停，等待维修','已交回，待复核，仍显示暂停'][step];
 advance.textContent=['登记暂停并报修','记录维修交回','试用通过，恢复开放'][step];
 summary.textContent=['一楼','二楼'].map(f=>{
   const pts=items.filter(s=>s.floor===f);
   return f+'暂停 '+pts.filter(s=>s.phase==='paused').length+' / '+pts.length+' 处'
 }).join('　');
 reset.disabled=!isDemo();
}
select.onchange=renderDesk;renderDesk();
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){demo=loadDemo();refreshDemo()}});
const firstSports=['bike','ski','basketball'];
const carousel=[...firstSports.map(findItem),...items.filter(s=>!firstSports.includes(s.id))];
const closeups={bike:'路线选择屏',ski:'滑雪踏板',basketball:'投篮靶位'};
const specialNames={clay:'飞碟',target:'神枪手'};
const coverInterval=2000, reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
let slide=0,currentPage='home',focusFloor='一楼';
// Pause applies only to this visit. A fresh scan starts the two-second loop.
let play=true;
let timer=0,deadline=0,spotInView=false,gesture=null,browsing=false,swiped=false;
const spot=$('#spot'),tabs=$('#spotTabs'),pause=$('#pause'),stageBox=$('.showcase');
const circular=n=>(n+carousel.length)%carousel.length;
const prepared=new Map();
const previews=window.framePreviews;
let warming=false;
function frameSrc(id){
 return closeups[id]||id==='squash'?coverSource(id):'assets/fast/'+id+'.webp';
}
// Keep incomplete WebP scans off the visible layer. Rendering the preview and
// advancing the carousel never depend on a network callback or decode promise.
function decoded(src,priority='low'){
 const im=new Image();
 im.decoding='async';im.fetchPriority=priority;
 const ready=new Promise(resolve=>{
  im.onerror=()=>resolve(false);
  im.onload=async()=>{
   if(im.decode)try{await im.decode()}catch{}
   resolve(im.naturalWidth>0);
  };
  im.src=asset(src);
 });
 return {im,ready};
}
function preload(src,priority='low'){
 if(!prepared.has(src))prepared.set(src,decoded(src,priority));
 const cached=prepared.get(src);
 if(priority==='high')cached.im.fetchPriority=priority;
 return cached;
}
function detailSrc(id){return 'assets/merchant/'+id+'-detail.jpg'}
function prepare(index,amount){
 const keep=new Set();
 for(let j=-1;j<=amount;j++){
  const s=carousel[circular(index+j)],src=frameSrc(s.id);
  keep.add(src);
  if(j>=0)preload(src,j===0&&spotInView?'high':'low');
  if(closeups[s.id]){
   keep.add(detailSrc(s.id));
   if(j>=0)preload(detailSrc(s.id));
  }
 }
 for(const k of prepared.keys())if(!keep.has(k))prepared.delete(k);
}
function enhance(layer,s){
 if(layer.dataset.enhancing)return;
 layer.dataset.enhancing='1';
 const photo=layer.querySelector('.coverPhoto');
 const full=preload(frameSrc(s.id),spotInView?'high':'low');
 full.ready.then(ok=>{
  if(ok&&layer.isConnected&&layer.classList.contains('current'))photo.src=full.im.src;
 });
 if(closeups[s.id]){
  const detail=preload(detailSrc(s.id));
  detail.ready.then(ok=>{
   if(!ok||!layer.isConnected||!layer.classList.contains('current'))return;
   const lens=layer.querySelector('.zoomDetail');
   lens.querySelector('.zoomRim').append(detail.im.cloneNode());
   lens.hidden=false;
  });
 }
}
function warmGallery(){
 if(currentPage!=='home'||document.hidden)return;
 warming=true;
 const frame=spot.querySelector('.current');
 if(frame)enhance(frame,carousel[slide]);
 prepare(slide,play?(spotInView?2:1):0);
}
function coverPhoto(s){
 const el=new Image(),cached=prepared.get(frameSrc(s.id))?.im;
 el.alt='';el.className='coverPhoto';el.decoding='sync';
 el.src=cached?.complete&&cached.naturalWidth?cached.src:previews[s.id];
 return el;
}

function makeFrame(s){
 const layer=make('div',null,'sportCover '+s.id+(s.id==='squash'?' illustrated':''));
 layer.setAttribute('aria-hidden','true');
 const travel=make('div',null,'coverTravel'),photo=coverPhoto(s);
 travel.append(photo);
 const folio=make('div',null,'coverFolio');
 folio.append(make('span',s.floor),make('span',s.category));
 layer.append(travel,make('div',null,'coverWash'),folio);
 if(closeups[s.id]){
  const lens=make('div',null,'zoomDetail'),rim=make('div',null,'zoomRim');
  lens.hidden=true;
  lens.append(rim,make('span',closeups[s.id]));layer.append(lens);
 }
 const split=s.name.length<=3?0:2;
 const prefix=specialNames[s.id]?'模拟射击':s.name.slice(0,split);
 const words=make('div',null,'coverWords'),mask=make('div',null,'titleMask');
 if(prefix)words.append(make('div',prefix,'sportPrefix'));
 mask.append(make('strong',specialNames[s.id]||s.name.slice(split),'sportWord'));
 const status=make('div',null,'coverStatus');
 status.append(make('i',null,'lamp '+s.phase),make('span',s.status+'　·　查看项目 ↗'));
 words.append(mask,status);
 layer.append(words);
 return layer;
}
const hit=button('',e=>{if(!swiped||e.detail===0)openDetail(carousel[slide].id)});
hit.className='coverHit';
function cover(idx){
 const next=circular(idx),old=spot.querySelector('.current');
 if(old&&next===slide){
  const s=carousel[slide];
  old.querySelector('.lamp').className='lamp '+s.phase;
  old.querySelector('.coverStatus span').textContent=s.status+'　·　查看项目 ↗';
  return;
 }
 slide=next;
 const s=carousel[slide],frame=makeFrame(s);
 const prior=spot.querySelector('.previous');
 if(prior)prior.remove();
 if(old)old.classList.replace('current','previous');
 frame.classList.add('current');
 if(!old)frame.classList.add('initial');
 hit.setAttribute('aria-label','查看'+s.name+'详情');
 spot.append(frame,hit);
 $('#spotNo').textContent=(slide+1)+'/'+carousel.length;
 Array.from(tabs.children).forEach((el,i)=>{
  el.classList.toggle('on',i===slide);
  el.setAttribute('aria-pressed',String(i===slide));
 });
 const target=tabs.children[slide];
 if(!$('#home').hidden&&target.offsetWidth){
  const left=target.offsetLeft;
  if(left<tabs.scrollLeft||left+target.offsetWidth>tabs.scrollLeft+tabs.clientWidth)
   {
    const x=Math.max(0,left-6);
    if(play&&!reducedMotion.matches&&typeof tabs.scrollTo==='function')tabs.scrollTo({left:x,behavior:'smooth'});
    else tabs.scrollLeft=x;
   }
 }
 if(warming||spotInView)warmGallery();
}
function canRun(){
 return play&&spotInView&&!document.hidden&&currentPage==='home'&&!$('#detail').open&&!gesture&&!browsing;
}
function goSpot(idx){cover(idx);autoplay()}
function tick(){
 timer=0;
 if(!canRun())return;
 try{cover(slide+1)}
 finally{
  const now=performance.now();
  deadline=(now-deadline>80?now:deadline)+coverInterval;
  if(canRun())timer=setTimeout(tick,Math.max(0,deadline-now));
 }
}
function autoplay(){
 clearTimeout(timer);timer=0;
 pause.setAttribute('aria-label',play?'暂停动效与轮播':'开启动效与轮播');
 pause.classList.toggle('paused',!play);
 stageBox.classList.toggle('still',!play);
 if(canRun()){
  deadline=performance.now()+coverInterval;
  timer=setTimeout(tick,coverInterval);
 }
}


for(const [i,s] of carousel.entries()){
 const b=button(s.name,()=>goSpot(i));b.append(make('i',null,'tabRule'));tabs.append(b);
}
$('#prior').onclick=()=>goSpot(slide-1);$('#next').onclick=()=>goSpot(slide+1);
pause.onclick=()=>{play=!play;autoplay();updateParallax()};
spot.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();goSpot(slide+(e.key==='ArrowLeft'?-1:1))}
};
hit.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 swiped=false;gesture={x:e.clientX,y:e.clientY,id:e.pointerId};if(hit.setPointerCapture)hit.setPointerCapture(e.pointerId);clearTimeout(timer)
};
hit.onpointerup=e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
 if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.4){swiped=true;goSpot(slide+(dx<0?1:-1))}
 else autoplay();
};
hit.onlostpointercapture=hit.onpointercancel=()=>{if(gesture){gesture=null;autoplay()}};
tabs.addEventListener('pointerdown',()=>{browsing=true;clearTimeout(timer)});
function releaseTabs(){if(browsing){browsing=false;autoplay()}}
window.addEventListener('pointerup',releaseTabs);window.addEventListener('pointercancel',releaseTabs);
function updateParallax(){
 if(currentPage!=='home'||!spotInView)return;
 const px=!play||reducedMotion.matches?0:Math.max(0,Math.min(170,scrollY-start-span));
 spot.style.setProperty('--photoY',Math.round(px*.16)+'px');
 spot.style.setProperty('--titleY',Math.round(px*.045)+'px');
}
// Also measure the viewport on scroll. Some embedded browsers batch or
// suppress IntersectionObserver callbacks when the page is restored.
let parallaxFrame=0;
function checkVisibility(){
 parallaxFrame=0;
 const rect=spot.getBoundingClientRect();
 const visible=currentPage==='home'&&rect.height>0&&rect.bottom>45&&rect.top<innerHeight-58;
 const changed=spotInView!==visible;
 spotInView=visible;
 if(currentPage==='home'&&!warming&&rect.top<innerHeight+255)warmGallery();
 if(visible){
  if(changed)warmGallery();
  updateParallax();
 }
 if(changed||(!timer&&canRun()))autoplay();
}
function queueVisibility(){
 if(!parallaxFrame)parallaxFrame=requestAnimationFrame(checkVisibility);
}
function resume(){
 gesture=null;browsing=false;
 checkVisibility();autoplay();
}
window.addEventListener('scroll',queueVisibility,{passive:true});
window.addEventListener('resize',queueVisibility);
window.addEventListener('pageshow',e=>{if(e.persisted)resume();else queueVisibility()});
window.addEventListener('focus',resume);
document.addEventListener('visibilitychange',resume);
if('IntersectionObserver'in window)new IntersectionObserver(queueVisibility).observe(spot);
cover(0);
autoplay();


function showFloor(f){
 focusFloor=f;
 const allHere=items.filter(s=>s.floor===f);
 $('#levels').replaceChildren(...['一楼','二楼'].map((floor,i)=>{
  const b=button((i+1)+'F　'+floor+' · '+items.filter(x=>x.floor===floor).length+' 处',()=>showFloor(floor));
  b.classList.toggle('primary',floor===f);return b
 }));
 const rows=allHere.slice(0,3).map(s=>{
  const b=button(s.name,()=>openDetail(s.id));b.append(make('small',s.status+'　›',safestate(s)));return b
 });
 $('#tour').replaceChildren(...rows,button('查看'+f+'全部 '+allHere.length+' 处　→',()=>{
  $('#find').value='';$('#floor').value=f;setFilter(0);location.hash='sports';
 }));
}
function homeStatus(){
 $('#homeNotice h3').textContent=$('#stopLabel').textContent;
 $('#homeNotice small').textContent=$('#stopInfo').textContent;
 $('#homeNotice .chips').replaceChildren(...items.filter(s=>s.phase==='paused').map(s=>button(s.name,()=>openDetail(s.id))));
 showFloor(focusFloor);
}
homeStatus();
function setFilter(i){
 $('#phase').selectedIndex=i;
 Array.from($('#states').children).forEach((b,j)=>b.classList.toggle('primary',j===i));directory();
}
['全部','开放','暂停'].forEach((text,i)=>$('#states').append(button(text,()=>setFilter(i))));
$('#states button').classList.add('primary');
const photos=[
 ['facade','场馆正门'],['entrance','接待前台'],['bike','虚拟骑行'],['ski','模拟滑雪'],['basketball','数字篮球'],['curling','冰壶投影冰道',1],['fitness','体测区'],['training-table','乒乓球活动区'],['boxing','互动拳击',1],['rowing','赛艇体验区',1],['climbing','攀岩空间',1],['tabletennis','互动乒乓球',1]
];
function buildAlbum(){
 if($('#album').childElementCount)return;
 for(const [id,title,visit] of photos){
  const src='/assets/'+(visit?'visit/'+id+'.jpg':'merchant/'+id+'.webp');
  const b=button('',()=>{
   const root=$('#detailBody');delete root.dataset.station;
   const image=pic(src,title);image.className='photo';
   root.replaceChildren(make('h2',title),image,make('small',visit?'12 月 5 日走访实拍':'场馆展示图'));
   if(findItem(id))root.append(button('查看项目详情 ›',()=>openDetail(id)));openDialog()
  });
  b.append(pic(src,title),make('span',title+' ↗'));$('#album').append(b);
 }
}
if('IntersectionObserver'in window){
 const gallery=new IntersectionObserver(([v])=>{if(v.isIntersecting){buildAlbum();gallery.disconnect()}},{rootMargin:'300px'});
 gallery.observe($('#album'));
}else buildAlbum();
const reviewKey='qingqing-local-review';
function showReview(){
 const text=read(reviewKey,'');
 $('#reviews').replaceChildren(make('p',text||'去过的话，聊聊哪项最值得玩。'),make('small','网页版评价只保存在本机，不会发送给场馆。'));
 $('#writeReview').textContent=text?'编辑评价':'写评价'
}
$('#writeReview').onclick=()=>{
 const root=$('#detailBody'),input=make('textarea');delete root.dataset.station;input.value=read(reviewKey,'');
 input.placeholder='哪一项让你印象最深？';input.maxLength=240;
 root.replaceChildren(make('h2','我的评价'),input,make('p','仅本机可见，清空后保存可删除。'),button('保存到本机',()=>{write(reviewKey,input.value.trim());showReview();closeDialog()}));openDialog()
};
showReview();

const sky=$('.sky'),scene=$('.scene'),route=$('.route'),outside=$('#outside'),inside=$('#inside'),canvas=$('#lens'),ctx=canvas.getContext('2d');
const title=$('#heroTitle'),note=$('#heroNote'),cue=$('#swipe'),mascot=$('#mascot'),opening=$('.opening'),bar=$('.rule i'),stage=$('.stage');
const stops=all('.track>div:first-child button');
let frame=0,paint=null,start=0,span=1,camera=null,lastP=-1,lastScene=-1;
function layout(){
 if(currentPage!=='home')return;
 const w=scene.clientWidth,h=scene.clientHeight;
 if(!w||!h)return;
 const hImg=Math.max(h,w/.8),wImg=hImg*.8;
 camera={w,h,x:w/2+.008*wImg,y:h/2+.0815*hImg};
 // Keep the transition layer small. The actual photographs stay at native resolution.
 const dpr=Math.min(devicePixelRatio||1,1.12,Math.sqrt(345000/(w*h)));
 const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 if(ctx)ctx.setTransform(cw/w,0,0,ch/h,0,0);
 paint={ctx,w,h,photo:inside.complete&&inside.naturalWidth?inside:null};
 start=route.getBoundingClientRect().top+scrollY-$('header').offsetHeight;
 span=Math.max(1,route.offsetHeight-stage.offsetHeight);
 outside.style.transformOrigin=camera.x+'px '+camera.y+'px';
 lastP=-1;queuePaint();
}
function queuePaint(){if(!frame&&currentPage==='home')frame=requestAnimationFrame(drawFrame)}
function drawFrame(){
 frame=0;
 if(currentPage!=='home'||!camera)return;
 const p=Math.max(0,Math.min(1,(scrollY-start)/span));
 if(p===lastP)return;
 const g=camera,r=lens.ramp,move=r(p,0,.61),scale=Math.pow(3.5,move);
 if(p<=.61||lastP<.61)outside.style.transform='translate3d('+((.5*g.w-g.x)*.70*move)+'px,'+((.5*g.h-g.y)*.70*move)+'px,0) scale('+scale+')';
 const ready=inside.complete&&inside.naturalWidth;
 const useLens=ctx&&paint.photo;
 // The lobby fills the viewport by 88%. Hand it off to the composited photo there.
 inside.style.opacity=ready?(useLens?r(p,.78,.865):r(p,.56,.94)):0;
 if(p>=.55||lastP<0||lastP>.55)inside.style.transform='scale('+(1+.045*r(p,.55,1))+')';
 const alpha=useLens?r(p,.27,.38)*(1-r(p,.85,.88)):0;
 canvas.style.opacity=alpha;
 if(alpha>0)lens.drawLens(paint,p,g);
 if(lastP<.23||p<=.23){sky.style.opacity=1-r(p,0,.23);mascot.style.opacity=1-r(p,0,.16)}
 opening.style.opacity=p<.89?1-r(p,.24,.42):r(p,.89,1);
 const atDesk=p>=.89;
 if(lastScene!==atDesk){
   title.textContent=atDesk?'接待前台':'青青逐活力，运动助成长。';
   note.textContent=atDesk?'出示团购券，在这里核销':'长海路 435 号';
   stops.forEach((b,i)=>b.classList.toggle('on',i===Number(atDesk)));
   lastScene=atDesk;
 }
 if(lastP<0||(p<.02)!==(lastP<.02))cue.style.visibility=p<.02?'visible':'hidden';
 bar.style.transform='scaleX('+(.035+.965*p)+')';lastP=p;
}
inside.addEventListener('load',layout);
// The full photo is fetched independently of the first visible frame. A
// truncated transfer never replaces the embedded, complete image.
let lobbyRequested=false;
function loadLobby(){
 if(lobbyRequested)return;
 lobbyRequested=true;
 const lobby=decoded('assets/merchant/entrance.webp','low');
 lobby.ready.then(ok=>{if(ok)inside.src=lobby.im.src});
}
function sharpenEntrance(){
 const full=decoded('assets/merchant/arrival-cover.webp','high');
 full.ready.then(ok=>{
  if(ok)outside.src=full.im.src;
  loadLobby();warmGallery();
 });
}
requestAnimationFrame(()=>requestAnimationFrame(sharpenEntrance));
window.addEventListener('scroll',loadLobby,{passive:true,once:true});
setTimeout(()=>{loadLobby();if(!warming)warmGallery()},2400);
window.addEventListener('scroll',queuePaint,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(layout).observe(scene);else window.addEventListener('resize',layout);
for(const b of all('[data-action]'))b.onclick=()=>{
 const action=b.dataset.action,behavior=matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';
 if(action==='guide'){
  const root=$('#detailBody');delete root.dataset.station;root.replaceChildren();contact(root);openDialog();
 }else if(action==='service'||action==='reviews'){
  $(action==='service'?'#homeNotice':'#reviews').scrollIntoView({behavior,block:'start'});
 }else scrollTo({top:start+(action==='inside'?span:0),behavior})
};

function navigate(){const [page,target]=location.hash.slice(1).split('/');currentPage=['home','sports','tickets','ask','mine'].includes(page)?page:'home';for(const sec of all('.page'))sec.hidden=sec.id!==currentPage;for(const a of all('nav a')){if(a.hash==='#'+currentPage)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}if($('#detail').open)closeDialog();window.scrollTo(0,0);$('header .brand').textContent=({home:'青少年健康促进中心体验馆',sports:'场馆项目',tickets:'购票与入馆',ask:'购前问答',mine:'我的'})[currentPage];if(currentPage==='home')layout();if(currentPage==='home'||currentPage==='tickets')requestAnimationFrame(()=>flowCopies.forEach(c=>c.draw()));if(currentPage==='mine')saved();if(currentPage==='tickets'&&target==='flow')requestAnimationFrame(()=>$('#flow').scrollIntoView());autoplay()}
window.addEventListener('hashchange',navigate);navigate();
window.addEventListener('hashchange',queueVisibility);queueVisibility();
