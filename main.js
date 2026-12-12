'use strict';
const {snapshot,offlineAnswer,lens,flow}=window.venue;
const {items,channels}=snapshot.catalog;
const $=q=>document.querySelector(q);
const all=q=>Array.from(document.querySelectorAll(q));
function make(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn){const b=make('button',text);b.type='button';b.onclick=fn;return b}
function anchor(text,url,cls){const a=make('a',text,cls);a.href=url;return a}
function asset(src){return './'+src.replace(/^\//,'')}
function pic(src,alt){const p=new Image();p.alt=alt||'';p.src=asset(src);return p}
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const favorites=new Set(read('qingqing-favorites',[]));
const findItem=id=>items.find(s=>s.id===id);
function tile(item){const b=button('',()=>openDetail(item.id));b.className='card';b.append(pic('/assets/plush/'+item.id+'.webp',''),make('strong',item.name),make('small',item.floor+' · '+item.status));return b}
function directory(){const q=$('#find').value.trim().toLowerCase(),floor=$('#floor').value,phase=$('#phase').value;
 const list=items.filter(s=>(floor==='全部楼层'||floor===s.floor)&&(phase==='全部状态'||(phase==='暂停')===(s.phase==='paused'))&&(s.name+' '+s.category).toLowerCase().includes(q));
 $('#cards').replaceChildren(...list.map(tile));$('#match').textContent=list.length?'共 '+list.length+(isDemo()?' 处 · 含本机模拟变更':' 处 · 走访记录 2026.12.05'):'没有符合条件的项目';}
function saved(){const list=items.filter(s=>favorites.has(s.id));$('#savedCount').textContent=list.length+' 处';$('#saved').replaceChildren(...(list.length?list.map(tile):[make('p','在项目详情里收藏孩子想玩的项目。')]))}
function openDialog(){const dlg=$('#detail');if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}dlg.scrollTop=0}
function closeDialog(){const dlg=$('#detail');if(dlg.close)dlg.close();else dlg.removeAttribute('open')}
function openDetail(id){const s=findItem(id),info=snapshot.details[id];if(!s||!info)return;
 const root=$('#detailBody'),caption=make('small',s.floor+' · '+s.status+(s.demo?' · 本机模拟':' · 走访记录 '+s.checked));root.dataset.station=id;root.replaceChildren(make('h2',s.name),caption);
 const media=info.photos?.filter(p=>p.asset)||[];const first=media[0]||{asset:'/assets/plush/'+id+'.webp',caption:'场馆毛绒形象 · 项目示意'};
 const fig=make('figure'),im=pic(first.asset,s.name);im.className='photo';fig.append(im,make('figcaption',first.caption));root.append(fig,make('p',id==='swimming'?'一楼标牌写着“游泳”，现场陈列两条艇。':info.intro),make('p',(s.demo?'12 月 5 日现场记录　':'')+info.observation));
 const fav=button(favorites.has(id)?'移出想玩清单':'加入想玩清单',()=>{if(favorites.has(id))favorites.delete(id);else favorites.add(id);write('qingqing-favorites',[...favorites]);saved();openDetail(id)});root.append(fav);openDialog()}
function contact(target){const box=make('div',null,'contactBox');box.append(make('h2','联系场馆'),make('p','杨浦区长海路 435 号 · 长海医院对面'),anchor('致电 021-33966063','tel:02133966063'));const detail=make('details');detail.append(make('summary','查看微信客服二维码'),pic('/assets/visit/service-qr.png','青青成长场馆客服二维码'));box.append(detail);target.append(box)}
all('.contact').forEach(contact);$('.close').onclick=closeDialog;$('#detail').onclick=e=>{if(e.target===$('#detail'))closeDialog()};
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
 $('header span').textContent=isDemo()?'本机模拟中':'课程体验版';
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
const examples=['39.9 元的券包含几个项目？','室内足球能玩吗？','怎么买票？'];let context=[];
function ask(q){q=q.trim();if(!q)return;const self=make('div',null,'bubble self');self.append(make('div','我','author'),make('p',q));const response=make('div',null,'bubble'),author=make('div',null,'author');author.append(pic('/assets/plush/facade.webp',''),make('span','青青'));response.append(author);
 const answer=offlineAnswer(q,context);if(isDemo()){response.append(make('small','设备状态含本机模拟变更'));answer.sources=answer.sources.map(src=>src.startsWith('走访项目目录')?'本机演示目录':src);answer.paragraphs=answer.paragraphs.map(line=>line.replace('走访目录中','演示目录中'))}context=answer.context||[];for(const p of answer.paragraphs)response.append(make('p',p));
 if(answer.purchase){const row=make('div',null,'actions');response.append(row);links(row)}
 if(answer.projects?.length){const row=make('div',null,'chips');row.append(...answer.projects.map(s=>button(s.name,()=>openDetail(s.id))));response.append(row)}
 if(answer.flow)response.append(anchor('查看分时客流','#tickets/flow'));if(answer.needsContact)contact(response);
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
 syncStatus();directory();saved();renderDesk();cover(slide);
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
function cover(idx){slide=(idx+carousel.length)%carousel.length;const s=carousel[slide],img=snapshot.details[s.id].photos.find(p=>p.asset);const b=button('',()=>openDetail(s.id));b.append(pic(img?img.asset:'/assets/plush/'+s.id+'.webp',s.name),make('strong',s.name+'　·　'+s.status));$('#spot').replaceChildren(b)}
function autoplay(){clearInterval(timer);$('#pause').textContent=play?'暂停轮播':'开始轮播';if(play&&spotInView&&!document.hidden&&currentPage==='home')timer=setInterval(()=>cover(slide+1),1500)}
$('#prior').onclick=()=>{cover(slide-1);autoplay()};$('#next').onclick=()=>{cover(slide+1);autoplay()};$('#pause').onclick=()=>{play=!play;autoplay()};cover(0);
let currentPage='home';
new IntersectionObserver(([v])=>{spotInView=v.isIntersecting;autoplay()}).observe($('#spot'));document.addEventListener('visibilitychange',autoplay);
const sky=$('.sky'),scene=$('.scene'),route=$('.route'),outside=$('#outside'),inside=$('#inside'),canvas=$('#lens'),ctx=canvas.getContext('2d');
const lobbyTexture=new Image();
lobbyTexture.onload=()=>layout();
lobbyTexture.src=inside.src;
Array.from('青少年健康促进中心').forEach((t,i)=>{const n=make('span',t),a=(i-4)/4;n.style.transform='translateY('+Math.round(11*a*a-4)+'px) rotate('+Math.round(a*7)+'deg)';sky.append(n)});
let frame=0,paint=null,start=0,span=1,camera=null;
function layout(){if(currentPage!=='home')return;const w=scene.clientWidth,h=scene.clientHeight;if(!w||!h)return;const hImg=Math.max(h,w/.8),wImg=hImg*.8;camera={w,h,x:w/2+.008*wImg,y:h/2+.0815*hImg};
 const dpr=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(ctx)ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);paint={ctx,w,h,photo:lobbyTexture.complete&&lobbyTexture.naturalWidth?lobbyTexture:null};start=route.getBoundingClientRect().top+scrollY-$('header').offsetHeight;span=Math.max(1,route.offsetHeight-$('.stage').offsetHeight);queuePaint()}
function queuePaint(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(currentPage!=='home'||!camera)return;
 const p=Math.max(0,Math.min(1,(scrollY-start)/span)),g=camera,r=lens.ramp,move=r(p,0,.61),scale=Math.pow(3.5,move);
 outside.style.transformOrigin=g.x+'px '+g.y+'px';outside.style.transform='translate('+((.5*g.w-g.x)*.70*move)+'px,'+((.5*g.h-g.y)*.70*move)+'px) scale('+scale+')';
 inside.style.opacity=r(p,paint.photo && ctx ? .78 : .56,.94);inside.style.transform='scale('+(1+.045*r(p,.55,1))+')';
 const alpha=ctx&&paint.photo?r(p,.27,.38)*(1-r(p,.93,.97)):0;canvas.style.opacity=alpha;if(alpha>0)lens.drawLens(paint,p,g);
 sky.style.opacity=1-r(p,0,.23);$('.opening').style.opacity=p<.89?1-r(p,.24,.42):r(p,.89,1);$('#heroTitle').textContent=p<.89?'青青逐活力，运动助成长。':'接待前台';$('#heroNote').textContent=p<.89?'长海路 435 号':'出示团购券，在这里核销';$('#swipe').style.visibility=p<.02?'visible':'hidden';$('.rule i').style.transform='scaleX('+(.035+.965*p)+')'})}
inside.addEventListener('load',layout);window.addEventListener('resize',layout);window.addEventListener('scroll',queuePaint,{passive:true});const resize=new ResizeObserver(layout);resize.observe(scene);
for(const b of all('[data-action]'))b.onclick=()=>{const action=b.dataset.action;if(action==='guide'){const root=$('#detailBody');delete root.dataset.station;root.replaceChildren();contact(root);openDialog()}else scrollTo({top:start+(action==='inside'?span:0),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};
function navigate(){const [page,target]=location.hash.slice(1).split('/');currentPage=['home','sports','tickets','ask','mine'].includes(page)?page:'home';for(const sec of all('.page'))sec.hidden=sec.id!==currentPage;for(const a of all('nav a')){if(a.hash==='#'+currentPage)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}if($('#detail').open)closeDialog();window.scrollTo(0,0);if(currentPage==='home')layout();if(currentPage==='mine')saved();if(currentPage==='tickets'&&target==='flow')requestAnimationFrame(()=>$('#flow').scrollIntoView());autoplay()}
window.addEventListener('hashchange',navigate);navigate();

