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
function tile(item){const b=button('',()=>openDetail(item.id));b.className='card '+safestate(item);b.append(pic('/assets/plush/'+item.id+'.webp',''),make('strong',item.name),make('span',item.floor+' · '+item.category,'cardCategory'),make('small',item.status,'stateBadge'));return b}
function directory(){const q=$('#find').value.trim().toLowerCase(),floor=$('#floor').value,phase=$('#phase').value;
 const list=items.filter(s=>(floor==='全部楼层'||floor===s.floor)&&(phase==='全部状态'||(phase==='暂停')===(s.phase==='paused'))&&q.split(/\s+/).every(word=>(s.floor+s.name+s.category).toLowerCase().includes(word)));
 $('#cards').replaceChildren(...list.map(tile));$('#match').textContent=list.length?'共 '+list.length+(isDemo()?' 处 · 含本机模拟变更':' 处 · 走访记录 2026.12.05'):'没有符合条件的项目';}
function saved(){const list=items.filter(s=>favorites.has(s.id));$('#savedCount').textContent=list.length+' 处';$('#saved').replaceChildren(...(list.length?list.map(tile):[make('p','在项目详情里收藏孩子想玩的项目。')]))}
function openDialog(){const dlg=$('#detail');if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}dlg.scrollTop=0;autoplay()}
function closeDialog(){const dlg=$('#detail');if(dlg.close)dlg.close();else dlg.removeAttribute('open')}
function openDetail(id){const s=findItem(id),info=snapshot.details[id];if(!s||!info)return;
 const root=$('#detailBody'),caption=make('small',s.floor+' · '+s.status+(s.demo?' · 本机模拟':' · 走访记录 '+s.checked));root.dataset.station=id;root.replaceChildren(make('h2',s.name),caption);
 const media=info.photos?.filter(p=>p.asset)||[];const first=media[0]||{asset:'/assets/plush/'+id+'.webp',caption:'场馆毛绒形象 · 项目示意'};
 const fig=make('figure'),im=pic(first.asset,s.name);im.className='photo';fig.append(im,make('figcaption',first.caption));root.append(fig,make('p',id==='swimming'?'一楼标牌写着“游泳”，现场陈列两条艇。':info.intro),make('p',(s.demo?'12 月 5 日现场记录　':'')+info.observation));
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
const points=flow.history, max=Math.max(...points.map(s=>s.mean)), width=640,height=105;
const coords=points.map((s,i)=>[(i/(points.length-1)*width).toFixed(1),(height-s.mean/max*(height-6)).toFixed(1)].join(',')).join(' ');
$('#graph').innerHTML='<svg viewBox="0 0 640 111" preserveAspectRatio="none" role="img" aria-label="模拟核销分时平均人数"><polygon points="0,110 '+coords+' 640,110" fill="#c7dcc7"/><polyline points="'+coords+'" fill="none" stroke="#21735d" vector-effect="non-scaling-stroke" stroke-width="2.5"/></svg>';
function updateFlow(){const p=points[Number($('#moment').value)];$('#amount').textContent=p.time+' · 约 '+Math.round(p.mean)+' 名孩子'}$('#moment').max=points.length-1;$('#moment').oninput=updateFlow;updateFlow();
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
 syncStatus();directory();saved();renderDesk();homeStatus();cover(slide);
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
const carousel=[...['bike','ski','basketball'].map(findItem),...items.filter(s=>!['bike','ski','basketball'].includes(s.id))];let slide=0,play=!matchMedia('(prefers-reduced-motion:reduce)').matches,timer=0,spotInView=false;
let currentPage='home',focusFloor='一楼',renderId=0;
const tabs=$('#spotTabs'),spot=$('#spot'),pause=$('#pause');
function goSpot(idx){clearTimeout(timer);cover(idx)}
for(const [i,s] of carousel.entries())tabs.append(button(s.name,()=>goSpot(i)));
function cover(idx){
 slide=(idx+carousel.length)%carousel.length;
 const s=carousel[slide],info=snapshot.details[s.id],img=info.photos.find(p=>p.asset),version=++renderId;
 const b=button('',()=>openDetail(s.id)),title=make('strong',s.name),credit=img?(img.showcase?'场馆展示图':(/商家/.test(img.caption)?'商家资料':'走访实拍')):'项目形象';
 const back=pic(img?img.asset:'/assets/plush/'+s.id+'.webp',s.name);
 back.className=img?'':'drawing';
 title.append(make('small',s.status+'　·　查看项目 ↗'));
 b.append(back,make('span',s.floor+' · '+s.category),title,make('em',credit));
 const refresh=()=>{
  if(version!==renderId)return;
  spot.replaceChildren(b);autoplay();
  $('#spotNo').textContent=(slide+1)+'/'+carousel.length;
  Array.from(tabs.children).forEach((el,i)=>el.classList.toggle('on',i===slide));
  const target=tabs.children[slide];
  if(!$('#home').hidden&&target.offsetWidth){
   const l=target.offsetLeft;
   if(l<tabs.scrollLeft || l+target.offsetWidth>tabs.scrollLeft+tabs.clientWidth)tabs.scrollLeft=Math.max(0,l-16);
  }
 };
 if(spotInView&&spot.firstChild&&back.decode){
  back.loading='eager';back.decode().then(refresh,refresh);
 }else refresh()
}
function autoplay(){
 clearTimeout(timer);
 pause.textContent=play?'Ⅱ':'▶';pause.setAttribute('aria-label',play?'暂停轮播':'开始轮播');
 if(play&&spotInView&&!document.hidden&&currentPage==='home'&&!$('#detail').open)timer=setTimeout(()=>cover(slide+1),1500);
}
$('#prior').onclick=()=>goSpot(slide-1);$('#next').onclick=()=>goSpot(slide+1);
pause.onclick=()=>{play=!play;autoplay()};
if('IntersectionObserver' in window){
 // Do not lay out the first carousel image while the entrance is still animating.
 let settle;
 window.addEventListener('scroll',()=>{
  if(spot.firstChild||currentPage!=='home')return;
  clearTimeout(settle);
  if(scrollY>=span*.90)settle=setTimeout(()=>{
   if(!spot.firstChild&&currentPage==='home'&&scrollY>=span*.90)cover(0)
  },180);
 },{passive:true});
 const observer=new IntersectionObserver(([v])=>{
  spotInView=v.isIntersecting;
  if(spotInView&&!spot.firstChild)cover(0);
  autoplay()
 },{threshold:.12});
 observer.observe(spot);
}else{spotInView=true;cover(0)}
document.addEventListener('visibilitychange',autoplay);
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
const homeFlow=$('#flow').cloneNode(true);
homeFlow.removeAttribute('id');
homeFlow.querySelectorAll('[id]').forEach(n=>n.id='h'+n.id);
homeFlow.querySelector('label').htmlFor='hmoment';
$('#homeFlow').append(homeFlow);
$('#hmoment').oninput=()=>{$('#moment').value=$('#hmoment').value;updateFlow();$('#hamount').textContent=$('#amount').textContent};
$('#moment').oninput=()=>{updateFlow();$('#hmoment').value=$('#moment').value;$('#hamount').textContent=$('#amount').textContent};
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
const lobbyTexture=new Image();
lobbyTexture.src=inside.src;
const title=$('#heroTitle'),note=$('#heroNote'),cue=$('#swipe'),mascot=$('#mascot'),opening=$('.opening'),bar=$('.rule i'),stage=$('.stage');
const stops=all('.track>div:first-child button');
Array.from('青少年健康促进中心').forEach((t,i)=>{
 const n=make('span',t),a=(i-4)/4;
 n.style.transform='translateY('+Math.round(14*a*a-9)+'px) rotate('+Math.round(a*12)+'deg)';
 sky.append(n);
});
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
 paint={ctx,w,h,photo:lobbyTexture.complete&&lobbyTexture.naturalWidth?lobbyTexture:null};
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
lobbyTexture.addEventListener('load',layout);inside.addEventListener('load',layout);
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

function navigate(){const [page,target]=location.hash.slice(1).split('/');currentPage=['home','sports','tickets','ask','mine'].includes(page)?page:'home';for(const sec of all('.page'))sec.hidden=sec.id!==currentPage;for(const a of all('nav a')){if(a.hash==='#'+currentPage)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}if($('#detail').open)closeDialog();window.scrollTo(0,0);$('header .brand').textContent=({home:'青少年健康促进中心体验馆',sports:'场馆项目',tickets:'购票与入馆',ask:'购前问答',mine:'我的'})[currentPage];if(currentPage==='home')layout();if(currentPage==='mine')saved();if(currentPage==='tickets'&&target==='flow')requestAnimationFrame(()=>$('#flow').scrollIntoView());autoplay()}
window.addEventListener('hashchange',navigate);navigate();

