async function previewFetch(url){const p=String(url);let data;if(p.startsWith("/data/"))data=window.SCOUT_PREVIEW_SNAPSHOT[p.split("/").pop()];else if(p==="/api/live")data={available:true,items:[],count:0};else if(p==="/api/models")data={models:[{id:"openrouter/free",name:"Auto"}]};else if(p==="/api/chat")data={reply:"This is a recorded portfolio demonstration; no AI request was sent."};else data={};return new Response(JSON.stringify(data||{}),{status:200,headers:{"Content-Type":"application/json"}});}
const $=s=>document.querySelector(s);
// One server-side relay per real page load; does not affect Scout data or chat.

const state={region:'core',query:'',status:'all',sort:'recommendation_desc',minFollowers:0,chatBusy:false,chatHistory:[],chatModel:'openrouter/free',chatModels:[{id:'openrouter/free',name:'Auto'}],selected:new Map(),visibleRows:new Map(),
  base:{core:[],fixup:[]},extra:{core:new Map(),fixup:new Map()},
  seen:new Set(),fresh:new Map(),excludedHandles:{core:new Set(),fixup:new Set()},feedReady:false,feedOK:false,liveCount:0};
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=v=>v===null||v===undefined||v===''?'—':Number(v).toLocaleString('en-US');
// Presentation only: the mascot never inserts candidates or changes source counts.
const scout=(()=>{
 const count=$('#japan-agent-count'),metric=count.closest('.agent-metric');
 const preview=$('#scout-preview');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let actual=null,displayed=0,busy=false,isPreview=false,runId=0,raf=0;
 let animations=[],timers=[],layer=null;
 const later=(fn,ms)=>{const id=setTimeout(fn,ms);timers.push(id);return id};
 const animate=(node,frames,options)=>{
  const animation=node.animate(frames,{fill:'both',...options});animations.push(animation);return animation;
 };
 function clear(){
  runId++;timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);
  animations.forEach(a=>a.cancel());animations=[];layer?.remove();layer=null;
  busy=false;isPreview=false;preview.disabled=false;
  metric.classList.remove('scout-hit');count.removeAttribute('aria-label');
  if(actual!==null){displayed=actual;count.textContent=number(actual);}
 }
 function setCount(value){displayed=value;count.textContent=number(value)}
 function play(from,to,{demo=false,intro=false}={}){
  clear();busy=true;isPreview=demo;preview.disabled=true;
  setCount(from);
  const token=runId;
  const delta=to-from;
  count.setAttribute('aria-label','Japan candidates: '+number(from));
  layer=document.createElement('div');layer.className='scout-fx';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="scout-flight"><div class="scout-speed"><i></i><i></i><i></i></div><img class="scout-flying-bird" src="/eng/v6094/case-assets/scout-real/scout-eagle.png" alt=""></div>'
   +'<div class="scout-target"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="31"/><circle cx="50" cy="50" r="19"/><path d="M50 7v19m0 48v19M7 50h19m48 0h19"/><path class="scout-target-corners" d="M18 31V18h13m38 0h13v13m0 38v13H69m-38 0H18V69"/><circle class="scout-target-dot" cx="50" cy="50" r="3"/></svg></div>'
   +'<div class="scout-impact"><i class="scout-flash"></i><i class="scout-ring"></i><i class="scout-ring second"></i><b class="scout-impact-star">✦</b></div>'
   +'<div class="scout-delta"></div>';
  document.body.append(layer);
  const flight=layer.querySelector('.scout-flight'),target=layer.querySelector('.scout-target');
  const impact=layer.querySelector('.scout-impact'),badge=layer.querySelector('.scout-delta');
  const position=()=>{
   const rect=count.getBoundingClientRect();
   return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
  };
  const p=position(),w=innerWidth;
  for(const node of [target,impact,badge]){node.style.left=p.x+'px';node.style.top=p.y+'px'}
  badge.textContent=delta>0?'+'+number(delta):'';
  const hitAt=reduced.matches?0:1540;
  if(reduced.matches){flight.hidden=true;target.hidden=true;impact.hidden=true;}
  else{
   const size=w<650?88:126;
   flight.style.width=size+'px';flight.style.height=size+'px';
   const pose=(x,y,s,r)=>'translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0) rotate('+r+'deg) scale('+s+')';
   animate(flight,[
    {offset:0,transform:pose(w+130,75,1.15,15),opacity:0},
    {offset:.12,transform:pose(w*.85,92,1.1,-8),opacity:1},
    {offset:.46,transform:pose(Math.max(p.x+150,w*.42),115,1.05,-7),opacity:1},
    {offset:.69,transform:pose(p.x+115,Math.max(70,p.y-65),.9,-23),opacity:1},
    {offset:.92,transform:pose(p.x+17,p.y-5,.54,-28),opacity:1},
    {offset:1,transform:pose(p.x,p.y,.12,-36),opacity:0}
   ],{duration:hitAt,easing:'cubic-bezier(.23,.65,.45,1)'});
   animate(layer.querySelector('.scout-flying-bird'),[
    {transform:'scaleY(1) rotate(0deg)'},{transform:'scaleY(.84) rotate(-3deg)'},{transform:'scaleY(1) rotate(0deg)'}
   ],{duration:190,iterations:8,easing:'ease-in-out'});
   animate(target,[{opacity:0,transform:'translate(-50%,-50%) scale(1.8) rotate(-75deg)'},
    {offset:.25,opacity:1,transform:'translate(-50%,-50%) scale(.95) rotate(0deg)'},
    {offset:.55,opacity:.55,transform:'translate(-50%,-50%) scale(1.09) rotate(0deg)'},
    {offset:.83,opacity:1,transform:'translate(-50%,-50%) scale(.93) rotate(0deg)'},
    {opacity:0,transform:'translate(-50%,-50%) scale(.65) rotate(30deg)'}
   ],{delay:480,duration:hitAt-480+90,easing:'ease-out'});
  }
  later(()=>{
   if(token!==runId)return;
   metric.classList.add('scout-hit');
   count.setAttribute('aria-label','Japan candidates: '+number(to)+(delta>0?', '+number(delta)+' added':''));
   if(!reduced.matches){
    animate(impact.querySelector('.scout-flash'),[{opacity:1,transform:'scale(.1)'},{opacity:.8,offset:.2,transform:'scale(1)'},{opacity:0,transform:'scale(1.8)'}],{duration:380});
    for(const [i,ring] of [...impact.querySelectorAll('.scout-ring')].entries())animate(ring,[{opacity:1,transform:'scale(.15)'},{opacity:0,transform:'scale('+(i?1.8:1.3)+')'}],{duration:650,delay:i*80,easing:'ease-out'});
    animate(impact.querySelector('.scout-impact-star'),[{opacity:1,transform:'scale(.1) rotate(-35deg)'},{offset:.3,opacity:1,transform:'scale(1.2) rotate(15deg)'},{opacity:0,transform:'scale(.7) rotate(45deg)'}],{duration:400});
    for(let i=0;i<12;i++){
     const spark=document.createElement('i');spark.className='scout-spark';impact.append(spark);
     const angle=i*Math.PI/6,radius=35+(i%3)*16;
     animate(spark,[{opacity:1,transform:'translate(-50%,-50%) scale(1)'},
      {opacity:0,transform:'translate(calc(-50% + '+Math.cos(angle)*radius+'px),calc(-50% + '+Math.sin(angle)*radius+'px)) scale(.1)'}],{duration:500+(i%3)*85,easing:'cubic-bezier(.12,.7,.35,1)'});
    }
    animate(count,[{opacity:1},{offset:.2,opacity:.18},{offset:.4,opacity:1},{offset:.6,opacity:.18},{offset:.8,opacity:1},{opacity:1}],{duration:640});
   }
   if(delta>0){
    animate(badge,reduced.matches?[{opacity:1},{offset:.85,opacity:1},{opacity:0}]:[
     {opacity:0,transform:'translate(-50%,-12px) scale(.6)'},
     {offset:.15,opacity:1,transform:'translate(-50%,-36px) scale(1.12)'},
     {offset:.3,opacity:1,transform:'translate(-50%,-33px) scale(1)'},
     {offset:.8,opacity:1,transform:'translate(-50%,-38px) scale(1)'},
     {opacity:0,transform:'translate(-50%,-47px) scale(.95)'}
    ],{duration:2100,easing:'ease-out'});
    if(reduced.matches)setCount(to);
    else{
     const started=performance.now();
     const tick=now=>{
      if(token!==runId)return;
      const t=Math.min(1,(now-started)/620);setCount(Math.round(from+delta*(1-Math.pow(1-t,3))));
      if(t<1)raf=requestAnimationFrame(tick);
     };
     raf=requestAnimationFrame(tick);
    }
   }else setCount(to);
  },hitAt);
  later(clear,hitAt+(intro?1100:2500));
 }
 return {
  update(value){
   const previous=actual;actual=value;
   if(previous===null){setCount(value);return;}
   if(value===previous){if(!busy)setCount(value);return;}
   const from=isPreview?previous:displayed;
   if(value>previous)play(from,value);else clear();
  },
  intro(){if(actual!==null&&!busy)play(actual,actual,{intro:true})},
  preview(){if(actual!==null&&!busy)play(actual,actual+10,{demo:true})},
  cancel:clear
 };
})();
$('#scout-preview').addEventListener('click',()=>scout.preview());
addEventListener('resize',()=>scout.cancel());
addEventListener('scroll',()=>scout.cancel(),{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)scout.cancel()});
function compact(v){
 if(v===null||v===undefined||v==='')return '—';
 const n=Number(v);if(!Number.isFinite(n))return '—';
 if(Math.abs(n)>=1e6)return Number((n/1e6).toFixed(1))+'M';
 if(Math.abs(n)>=1e3)return Number((n/1e3).toFixed(1))+'K';
 return number(n);
}
function igUrl(v){try{const url=new URL(v);return url.protocol==='https:'&&/^(www\.)?instagram\.com$/.test(url.hostname)?url.href:'#'}catch{return '#'}}
const englishEvidence={"KFC 할인 상품 판매·할인 게시물 확인":"KFC promotional sales post","Instagram Reel에서 연락 근거 확인":"Contact evidence in Instagram Reel","Instagram Post에서 연락 근거 확인":"Contact evidence in Instagram post","육아용품 공동구매 게시물 확인":"Parenting products group-buy post","블러셔 공동구매 게시물 확인":"Blush group-buy post","메이크업 공동구매 게시물 확인":"Makeup group-buy post","Threads에서 연락 근거 확인":"Contact evidence on Threads","Instagram 프로필에서 계정 확인":"Instagram profile verified","장바구니 카트 공동구매 게시물 확인":"Shopping cart group-buy post","공동구매 진행 게시물 확인":"Active group-buy post","Instagram에서 크리에이터 프로필 확인":"Creator profile on Instagram","선풍기 공동구매 게시물 확인":"Fan group-buy post","타이중·신주 오프라인 매장 안내 확인":"Taichung and Hsinchu store information","Instagram에서 연락 근거 확인":"Contact evidence on Instagram","간편 육수를 활용한 요리 소개 확인":"Cooking post featuring instant broth","양말 공동구매 게시물 확인":"Socks group-buy post","타이중 음식점 방문 후기 확인":"Taichung restaurant review","간식 소개 게시물에서 연락 근거 확인":"Contact evidence in snack post","공동구매 판매 페이지 연결 확인":"Group-buy sales page link","메이크업 소개 게시물에서 연락 근거 확인":"Contact evidence in makeup post","Instagram·YouTube 활동 링크 확인":"Instagram and YouTube activity links","티셔츠 공동구매 게시물 확인":"T-shirt group-buy post","피부 미백 크림 제품 소개 확인":"Brightening cream product post","생크림 롤케이크 소개 게시물 확인":"Cream roll cake post","상품 주문 마감 안내 게시물 확인":"Order deadline post","클렌징 공동구매 게시물 확인":"Cleanser group-buy post","스킨케어 공동구매 게시물 확인":"Skincare group-buy post","매장 정기 운영 안내 게시물 확인":"Store operating schedule post","주방 세정제 증정 행사 안내 확인":"Kitchen cleaner giveaway post","생활용품 소개 게시물에서 연락 근거 확인":"Contact evidence in household goods post","아동용 백팩 신제품 소개 확인":"Children's backpack product post","요거트 제품 공동구매 게시물 확인":"Yogurt group-buy post","디저트 공동구매 게시물 확인":"Dessert group-buy post","방한 근거 미확인":"Korea visit unverified","서울 여행 콘텐츠 확인":"Seoul travel content","한국 여행·방문 관련 게시물 확인":"Korea travel or visit post","방한 관련 게시물 확인":"Korea visit post","한국 거주·체류 소개 확인":"Korea residence or stay mentioned","한국 거주 관련 단서 확인":"Evidence of Korea residence","부산 여행 콘텐츠 확인":"Busan travel content","한국 여행 관련 단서 확인":"Evidence of Korea travel","리빙":"Home & Living","뷰티":"Beauty","패션":"Fashion","푸드":"Food","라이프스타일":"Lifestyle","유아":"Baby","테크":"Tech","펫":"Pets","육아":"Parenting","건강식품":"Health Food","음악/영상 콘텐츠":"Music / Video","한국잡화":"Korean Goods","비건/식품":"Vegan / Food","친환경 라이프스타일":"Eco Lifestyle","굿즈":"Merchandise","게임":"Gaming","반려동물":"Pets","라이프스타일/엔터테인먼트":"Lifestyle / Entertainment","여행":"Travel","식품":"Food","생활용품/청소":"Home / Cleaning","주방/식품":"Kitchen / Food","가전":"Appliances","여행용품":"Travel Goods","잡화/생활용품":"Household Goods","맛집":"Food","키즈":"Kids","주방/식기":"Kitchenware"};
const translateEvidence=v=>englishEvidence[v]||v;
const categories={beauty:'Beauty',food:'Food',lifestyle:'Lifestyle',fashion:'Fashion',travel:'Travel'};
const validDecisions=new Set(['PASS','REVIEW','REJECT','UNKNOWN']);
function decision(x){const key=String(x.reviewDecision||'UNKNOWN').toUpperCase();return validDecisions.has(key)?key:'UNKNOWN'}
function recommendation(x){
 // Display-only recommendation categories. Preserve the source reviewDecision as-is.
 // Requested mapping: old "연락 후보" -> "Highly recommended", old "제외" -> "추천".
 return decision(x)==='REJECT'
  ?{label:'Recommended',tier:'recommended'}
  :{label:'Highly recommended',tier:'strong'};
}
function status(x){const {label,tier}=recommendation(x);return '<span class="status '+tier+'">'+label+'</span>'}
function avatar(x){
 const initial=String(x.name||x.handle||'·').trim().charAt(0).toUpperCase();
 if(x.profileImage&&/^https:\/\//.test(x.profileImage))return '<img class="avatar" loading="lazy" referrerpolicy="no-referrer" alt="" src="'+escapeHtml(x.profileImage)+'">';
 return '<span class="avatar avatar-initial" aria-hidden="true">'+escapeHtml(initial)+'</span>';
}
function imageFallback(root){
 root.querySelectorAll('img.avatar').forEach(img=>img.addEventListener('error',()=>{
  const name=img.closest('.identity,.drawer-profile')?.querySelector('.name,h3')?.textContent||'·';
  const span=document.createElement('span');span.className='avatar avatar-initial';span.textContent=name.trim().charAt(0).toUpperCase()||'·';img.replaceWith(span);
 },{once:true}));
}
function buying(x,region=state.region){
 if(region==='fixup')return translateEvidence(x.koreaEvidenceSummary)||'Korea visit unverified';
 if(x.evidenceSummary)return translateEvidence(x.evidenceSummary);
 if(x.lastGroupbuy)return 'Group-buy: '+String(x.lastGroupbuy).slice(0,10).replaceAll('-','.');
 if(Number(x.groupbuyCount)>0)return 'Group buys: '+number(x.groupbuyCount)+' records';
 return null;
}
function merged(key){
 const map=new Map();
 for(const x of state.base[key])map.set(x.handle,x);
 for(const x of state.extra[key].values())map.set(x.handle,x);
 return [...map.values()];
}
function refreshNumbers(){
 const taiwan=merged('core'),japan=merged('fixup');
 $('#core-total').textContent=number(taiwan.length);
 $('#fixup-total').textContent=number(japan.length);
 $('#taiwan-total').textContent=number(taiwan.length);
 scout.update(japan.length);
 $('#taiwan-pass-count').textContent=number(taiwan.filter(x=>recommendation(x).tier==='strong').length);
 $('#contacted-total').textContent=number(taiwan.filter(x=>String(x.reviewStatus||'').toUpperCase()==='CONTACTED').length);
 $('#new-total').textContent=number(state.liveCount);
 $('#japan-agent-status').textContent=state.feedOK?'Checking every 60 seconds':'Saved data';
 const text=state.feedOK?'Japan feed live':'Saved data';
 $('#feed-text').textContent=text;
 $('#agent-connection').textContent=text;
 $('.header-status').classList.toggle('connected',state.feedOK);
 $('.agent-sync').classList.toggle('connected',state.feedOK);
}
function showDetail(x){
 const stats=[['Followers',compact(x.followers)],['Avg. Reels',compact(x.reels)],['Recommendation',recommendation(x).label],[state.region==='fixup'?'Korea Visit Evidence':'Group-buy History',buying(x)||'Unverified']];
 const fields=[['Recent Categories',(x.categories||[]).map(c=>categories[c]||translateEvidence(c)).join(', ')||'Not collected'],['Email',x.email||'Not collected']];
 $('#detail-content').innerHTML='<div class="drawer-profile">'+avatar(x)+'<div><h3>'+escapeHtml(x.name||x.handle)+'</h3><a href="'+escapeHtml(igUrl(x.profileUrl))+'" target="_blank" rel="noopener noreferrer">@'+escapeHtml(x.handle)+'</a></div></div>'
  +'<div class="drawer-metrics">'+stats.map(([label,value])=>'<div class="drawer-metric"><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>').join('')+'</div>'
  +fields.map(([label,value])=>'<section class="drawer-field"><h4>'+escapeHtml(label)+'</h4><p>'+escapeHtml(value)+'</p></section>').join('');
 imageFallback($('#detail-content'));$('#detail').showModal();
}
function metricValue(row,key){
 const raw=row[key];
 if(raw===null||raw===undefined||raw==='')return null;
 const value=Number(raw);
 return Number.isFinite(value)?value:null;
}
function compareMetric(a,b,key,direction){
 const left=metricValue(a,key),right=metricValue(b,key);
 if(left===null)return right===null?0:1;
 if(right===null)return -1;
 return (left-right)*direction;
}
function compareCandidates(a,b){
 const sort=state.sort;
 let result=0;
 if(sort==='recommendation_desc'||sort==='recommendation_asc'){
  const score={strong:2,recommended:1};
  const direction=sort.endsWith('_desc')?-1:1;
  result=((score[recommendation(a).tier]||0)-(score[recommendation(b).tier]||0))*direction;
  if(!result)result=compareMetric(a,b,'followers',-1);
 }else if(sort==='followers_desc'||sort==='followers_asc'){
  result=compareMetric(a,b,'followers',sort.endsWith('_desc')?-1:1);
  if(!result)result=((recommendation(b).tier==='strong')?1:0)-((recommendation(a).tier==='strong')?1:0);
 }else if(sort==='name'){
  result=String(a.name||a.handle).localeCompare(String(b.name||b.handle),'ko');
 }else if(sort==='new'){
  result=String(b.createdAt||b.updatedAt||'').localeCompare(String(a.createdAt||a.updatedAt||''));
  if(!result)result=compareMetric(a,b,'followers',-1);
 }else if(sort==='reels'){
  result=compareMetric(a,b,'reels',-1);
  if(!result)result=compareMetric(a,b,'followers',-1);
 }
 return result||String(a.handle||'').localeCompare(String(b.handle||''),'en');
}
function updateSortHeaders(){
 for(const column of ['followers','recommendation']){
  const th=document.querySelector('th[data-sort-col="'+column+'"]');
  const button=th.querySelector('.sort-trigger');
  const active=state.sort===column+'_asc'||state.sort===column+'_desc';
  const dir=active?(state.sort.endsWith('_desc')?'descending':'ascending'):'none';
  th.setAttribute('aria-sort',dir);
  button.classList.toggle('active',active);
  button.querySelector('.sort-indicator').textContent=active?(dir==='descending'?'↓':'↑'):'↕';
  button.title=column==='followers'?'Followers '+(dir==='descending'?'Switch to ascending':dir==='ascending'?'Switch to descending':'Sort descending'):
   'Recommendation '+(dir==='descending'?'Switch to ascending':dir==='ascending'?'Switch to descending':'Sort descending');
 }
}
function setSort(value){
 state.sort=value;
 draw();
}
document.querySelectorAll('.sort-trigger').forEach(button=>button.addEventListener('click',()=>{
 const col=button.dataset.sortCol;
 const next=state.sort===col+'_desc'?col+'_asc':col+'_desc';
 setSort(next);
}));
function draw(){
 let results=merged(state.region).filter(x=>Number(x.followers||0)>=state.minFollowers&&(!state.query||[x.name,x.handle,(x.categories||[]).join(' ')].join(' ').toLowerCase().includes(state.query)));
 results.sort(compareCandidates);
 updateSortHeaders();
 $('#result-title').textContent=state.region==='core'?'Taiwan Candidates':'Japan Candidates';
 $('#evidence-heading').textContent=state.region==='core'?'Group-buy History':'Korea Visit Evidence';
 $('#result-count').textContent=number(results.length);
 $('#table-count').textContent=number(results.length)+' shown';
 $('#table-footnote').textContent=state.region==='fixup'&&state.feedOK?'Saved + new candidates':'Snapshot: Oct 23, 2026';
 state.visibleRows=new Map(results.map(x=>[state.region+':'+x.handle,x]));
 const now=Date.now(),tbody=$('#rows');
 if(new URLSearchParams(location.search).get('replay')==='1')results=results.slice(0,24);
 tbody.innerHTML=results.map((x,i)=>{
  const buy=buying(x,state.region);
  const verifiedEvidence=!(state.region==='fixup'&&(!x.koreaEvidenceKind||x.koreaEvidenceKind==='unverified'));
  const cat=(x.categories||[]).length?x.categories.slice(0,3).map(c=>'<span class="chip">'+escapeHtml(categories[c]||translateEvidence(c))+'</span>').join(''):'<span class="weak">—</span>';
  const fresh=(state.fresh.get(x.handle)||0)>now;
  const tag=x.origin==='live'&&fresh?'<span class="new-tag">NEW</span>':'';
  const key=state.region+':'+x.handle;
  const checked=state.selected.has(key);
  return '<tr class="'+(fresh?'fresh ':'')+(checked?'is-selected':'')+'" data-key="'+escapeHtml(key)+'" aria-selected="'+checked+'" tabindex="0"><td class="check-column"><input class="row-check" type="checkbox" aria-label="@'+escapeHtml(x.handle)+' selected" data-key="'+escapeHtml(key)+'" '+(checked?'checked':'')+'></td><td><div class="identity">'+avatar(x)+'<div class="profile-names"><div class="identity-primary"><a class="handle" href="'+escapeHtml(igUrl(x.profileUrl))+'" target="_blank" rel="noopener noreferrer">@'+escapeHtml(x.handle)+'</a>'+tag+'</div><button type="button" class="name" data-index="'+i+'" title="'+escapeHtml(x.name||x.handle)+'">'+escapeHtml(x.name||x.handle)+'</button></div></div></td>'
    +'<td class="numeric" title="'+escapeHtml(number(x.followers))+'">'+compact(x.followers)+'</td>'
    +'<td>'+status(x)+'</td>'
    +'<td>'+(buy&&verifiedEvidence?'<span class="evidence" title="'+escapeHtml(buy)+'">'+escapeHtml(buy)+'</span>':'<span class="weak">'+(state.region==='fixup'?'Korea visit unverified':'Unverified')+'</span>')+'</td>'
    +'<td>'+cat+'</td></tr>';
 }).join('');
 imageFallback(tbody);
 tbody.querySelectorAll('[data-index]').forEach(button=>button.addEventListener('click',()=>showDetail(results[Number(button.dataset.index)])));
 refreshSelectionUI();
 $('#empty').hidden=results.length>0;
}

function updateSelectionStyles(){
 const tbody=$('#rows');
 tbody.querySelectorAll('tr[data-key]').forEach(tr=>{
  const selected=state.selected.has(tr.dataset.key);
  tr.classList.toggle('is-selected',selected);
  tr.setAttribute('aria-selected',String(selected));
  const checkbox=tr.querySelector('.row-check');if(checkbox)checkbox.checked=selected;
 });
}
function refreshSelectionUI(){
 const size=state.selected.size;
 const box=$('#selection-actions');
 box.hidden=size===0;
 if(size){
  $('#selected-count').textContent=size+' selected';
  const all=[...state.selected.values()];
  $('#selected-summary').textContent=all.length===1?'@'+all[0].candidate.handle:
   '@'+all[0].candidate.handle+' and '+(size-1)+' more';
  $('#selected-custom-dm').hidden=size!==1;
  $('#selected-distribute').hidden=size<2;
 }
 const header=$('#select-visible');
 const keys=[...state.visibleRows.keys()];
 const count=keys.filter(k=>state.selected.has(k)).length;
 header.disabled=keys.length===0;
 header.checked=keys.length>0&&count===keys.length;
 header.indeterminate=count>0&&count<keys.length;
}
function toggleCandidateSelection(key,forcedValue){
 const wanted=forcedValue===undefined?!state.selected.has(key):forcedValue;
 if(wanted){
  const candidate=state.visibleRows.get(key)||state.selected.get(key)?.candidate;
  if(!candidate)return;
  const region=key.startsWith('fixup:')?'fixup':'core';
  state.selected.set(key,{region,candidate});
 }else state.selected.delete(key);
 updateSelectionStyles();
 refreshSelectionUI();
}
$('#rows').addEventListener('click',event=>{
 if(event.target.closest('input.row-check'))return;
 const row=event.target.closest('tr[data-key]');
 if(row)toggleCandidateSelection(row.dataset.key);
});
$('#rows').addEventListener('change',event=>{
 if(event.target.matches('input.row-check'))toggleCandidateSelection(event.target.dataset.key,event.target.checked);
});
$('#rows').addEventListener('keydown',event=>{
 if(event.target.matches('tr[data-key]')&&(event.key==='Enter'||event.key===' ')){
  event.preventDefault();toggleCandidateSelection(event.target.dataset.key);
 }
});
$('#select-visible').addEventListener('change',event=>{
 for(const [key,candidate] of state.visibleRows){
  if(event.target.checked)state.selected.set(key,{region:state.region,candidate});
  else state.selected.delete(key);
 }
 updateSelectionStyles();refreshSelectionUI();
});
$('#selection-clear').addEventListener('click',()=>{
 state.selected.clear();updateSelectionStyles();refreshSelectionUI();
});
function selectedContext(){
 const all=[...state.selected.values()];
 return all.slice(0,20).map(({region,candidate})=>({region,name:candidate.name,
  handle:candidate.handle,followers:candidate.followers,
  categories:candidate.categories,evidence:buying(candidate,region),reviewDecision:decision(candidate)}));
}
$('#selected-custom-dm').addEventListener('click',()=>{
 const selected=[...state.selected.values()];if(selected.length!==1)return;
 const {region,candidate}=selected[0];
 const local=region==='fixup'?'Japan':'Taiwan';
 const prompt='Draft a personalized first collaboration DM for Instagram @'+candidate.handle+' in '+local+'. Use verified facts only. Do not send it. '+(local==='Taiwan'?'Provide Traditional Chinese (Taiwan) and English.':'Provide Japanese and English.');
 sendChat(prompt,selectedContext());
});
$('#selected-distribute').addEventListener('click',()=>{
 const selected=[...state.selected.values()];if(selected.length<2)return;
 const prepared=selectedContext();
 const limit=selected.length>20?' Cover only the first 20 selected creators; say that the remaining '+(selected.length-20)+' are excluded.':'';
 const regions=new Set(selected.map(v=>v.region));
 const language=regions.size===1?
  (selected[0].region==='fixup'?'Japanese with English translation':'Traditional Chinese (Taiwan) with English translation'):
  'Traditional Chinese for Taiwan and Japanese for Japan, each with English translation';
 const prompt='Prepare personalized collaboration DM drafts and a sender allocation list for '+selected.length+' selected creators. Include '+language+'. No Instagram sender is connected; do not mark messages sent or assign a sender. Use only supplied candidate facts.'+limit;
 sendChat(prompt,prepared);
});

function changeRegion(region){
 state.region=region;state.query='';state.minFollowers=0;$('#search').value='';
 document.querySelectorAll('[data-region]').forEach(button=>{
  const selected=button.dataset.region===region;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));
 });
 draw();
}
function announceNew(count){
 const bar=$('#live-notice');bar.textContent=number(count)+' new Japan candidates added.';bar.hidden=false;
 setTimeout(()=>{bar.hidden=true;draw()},6300);
}
async function checkFeed(){
 if(document.visibilityState==='hidden')return;
 try{
  const res=await previewFetch('/api/live',{cache:'no-store'});
  if(!res.ok)throw Error('feed_error');
  const payload=await res.json();
  if(!payload.available||!Array.isArray(payload.items))throw Error('feed_unavailable');
  const initial=new Set(state.base.fixup.map(x=>x.handle));
  let added=0;
  for(const row of payload.items){
   if(!row.handle||initial.has(row.handle)||state.excludedHandles.fixup.has(String(row.handle).toLowerCase()))continue;
   const first=!state.seen.has(row.handle);
   state.extra.fixup.set(row.handle,row);state.seen.add(row.handle);
   if(first&&state.feedReady){state.fresh.set(row.handle,Date.now()+5800);added++;}
  }
  state.liveCount=Number.isFinite(payload.count)?payload.count:state.extra.fixup.size;
  state.feedReady=true;state.feedOK=true;refreshNumbers();draw();
  if(added)announceNew(added);
 }catch(e){state.feedReady=true;state.feedOK=false;refreshNumbers();draw();}
}
document.querySelectorAll('[data-region]').forEach(button=>button.addEventListener('click',()=>changeRegion(button.dataset.region)));
$('#search').addEventListener('input',event=>{state.query=event.target.value.trim().toLowerCase();draw()});
$('#close-detail').addEventListener('click',()=>$('#detail').close());
$('#detail').addEventListener('click',event=>{if(event.target===$('#detail'))$('#detail').close()});

(async()=>{
 try{
  const [tw,jp,excluded]=await Promise.all(['/data/core-makers.json','/data/fixup.json','/data/excluded-handles.json'].map(url=>previewFetch(url).then(r=>{if(!r.ok)throw Error(url);return r.json()})));
  state.excludedHandles.core=new Set((excluded.core||[]).map(v=>String(v).toLowerCase()));
  state.excludedHandles.fixup=new Set((excluded.fixup||[]).map(v=>String(v).toLowerCase()));
  state.base.core=(tw.items||[]).filter(x=>!state.excludedHandles.core.has(String(x.handle).toLowerCase()));
  state.base.fixup=(jp.items||[]).filter(x=>!state.excludedHandles.fixup.has(String(x.handle).toLowerCase()));
  refreshNumbers();draw();window.scoutPreviewReady=true;window.dispatchEvent(new Event('scout:ready'));
 }catch(e){console.error('Snapshot load error',e);$('#empty').hidden=false;$('#empty').textContent='Unable to load candidate data.'}
})();

function addMessage(role,text){
 const node=document.createElement('div');node.className='message '+(role==='user'?'user-message':'assistant-message');
 const label=document.createElement('div');label.className='message-label';
 if(role==='user')label.textContent='You';
 else{
  const portrait=document.createElement('span');portrait.className='scout-chat-avatar';
  const image=document.createElement('img');image.src='/eng/v6094/case-assets/scout-real/scout-standing.png?v=20261023-profile';image.alt='Scout';image.width=42;image.height=42;
  portrait.append(image);label.append(portrait);
 }
 const body=document.createElement('div');body.className='message-body';body.textContent=text;
 node.append(label,body);$('#chat-messages').append(node);
 $('#chat-messages').scrollTop=$('#chat-messages').scrollHeight;
 return node;
}
addMessage('assistant','Hi, I am Scout.\nTell me which creators to find or what message to draft.');
function localFilterRequest(message){
 const text=message.toLowerCase();
 if(!/\b(find|show|filter|list|select)\b/i.test(text)||/\b(dm|message|draft|send|write)\b/i.test(text))return null;
 const region=/japan|japanese/i.test(text)?'fixup':/taiwan|taiwanese/i.test(text)?'core':null;
 if(!region)return null;
 const match=text.match(/(\d+(?:\.\d+)?)\s*([km])?\s*(?:\+|followers|or more|and above|at least)?/i);
 if(!match)return null;
 const amount=Math.round(Number(match[1])*(match[2]?.toLowerCase()==='k'?1000:match[2]?.toLowerCase()==='m'?1000000:1));
 return amount>=1000&&amount<=1e8?{region,amount}:null;
}
async function sendChat(prompt,overrideCandidates=null){
 const text=String(prompt||'').trim().slice(0,1000);
 if(!text||state.chatBusy)return;
 addMessage('user',text);
 const filter=localFilterRequest(text);
 if(filter){
  changeRegion(filter.region);state.minFollowers=filter.amount;state.sort='followers_desc';draw();
  const count=merged(filter.region).filter(x=>Number(x.followers||0)>=filter.amount).length;
  addMessage('assistant','Showing '+number(count)+' '+(filter.region==='fixup'?'Japan':'Taiwan')+' candidates with at least '+compact(filter.amount)+' followers.');
  previewFetch('/api/activity',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({request:text,region:filter.region,amount:filter.amount})})
   .then(response=>{if(!response.ok)showActivityWarning()}).catch(showActivityWarning);
  return;
 }
 state.chatBusy=true;$('#chat-send').disabled=true;
 const pending=addMessage('assistant','Preparing a reply…');
 pending.classList.add('is-thinking');
 const messages=[...state.chatHistory,{role:'user',content:text}].slice(-8);
 const candidates=overrideCandidates||merged(state.region).filter(x=>decision(x)!=='REJECT').sort((a,b)=>Number(b.followers||0)-Number(a.followers||0)).slice(0,20).map(x=>({
  region:state.region,name:x.name,handle:x.handle,followers:x.followers,categories:x.categories,reviewDecision:decision(x)
 }));
 try{
  const response=await previewFetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages,candidates,model:state.chatModel,language:'en'})});
  const payload=await response.json();
  if(response.headers.get('X-Scout-Activity')==='unavailable'||response.headers.get('X-Scout-Law-Activity')==='unavailable')showActivityWarning();
  if(!response.ok){
   const errors={rate_limited:'Chat rate limit reached. Please try again later.',chat_not_configured:'Chat connection is unavailable.',unsupported_model:'This model is unavailable. Please select another.'};
   pending.querySelector('.message-body').textContent=errors[payload.error]||'No reply received. Please try again.';
  }else{
   pending.querySelector('.message-body').textContent=payload.reply;
   state.chatHistory=[...messages,{role:'assistant',content:payload.reply}].slice(-8);
  }
 }catch(e){pending.querySelector('.message-body').textContent='Connection error. Please try again.';}
 finally{pending.classList.remove('is-thinking');state.chatBusy=false;$('#chat-send').disabled=false;$('#chat-messages').scrollTop=$('#chat-messages').scrollHeight;}
}
$('#chat-form').addEventListener('submit',event=>{
 event.preventDefault();
 const box=$('#chat-input'),text=box.value;box.value='';sendChat(text);
});
function showActivityWarning(){const notice=$('#activity-warning');if(notice)notice.hidden=false}
const modelPicker=$('#model-picker');
const modelTrigger=$('#chat-model-trigger');
const modelMenu=$('#chat-model-menu');
function closeModelMenu(focusTrigger=false){
 if(modelMenu.hidden)return;
 modelMenu.hidden=true;
 modelTrigger.setAttribute('aria-expanded','false');
 modelPicker.classList.remove('is-open');
 if(focusTrigger)modelTrigger.focus();
}
function focusModelOption(index){
 const options=[...modelMenu.querySelectorAll('.model-picker-option')];
 if(!options.length)return;
 options[(index+options.length)%options.length].focus();
}
function openModelMenu(focusMode='selected'){
 modelMenu.hidden=false;
 modelPicker.classList.add('is-open');
 modelTrigger.setAttribute('aria-expanded','true');
 if(focusMode==='none')return;
 const options=[...modelMenu.querySelectorAll('.model-picker-option')];
 const selectedIndex=options.findIndex(option=>option.dataset.modelId===state.chatModel);
 focusModelOption(focusMode==='last'?options.length-1:focusMode==='first'?0:Math.max(0,selectedIndex));
}
function chooseModel(id){
 const found=state.chatModels.find(model=>model.id===id);
 if(!found)return;
 state.chatModel=id;
 $('#chat-model-label').textContent=found.name;
 renderModelMenu();
 closeModelMenu(true);
}
function renderModelMenu(){
 modelMenu.replaceChildren();
 for(const model of state.chatModels){
  const option=document.createElement('button');
  option.type='button';
  option.className='model-picker-option';
  option.setAttribute('role','option');
  option.dataset.modelId=model.id;
  const selected=model.id===state.chatModel;
  option.setAttribute('aria-selected',String(selected));
  if(selected)option.classList.add('selected');
  const label=document.createElement('span');
  label.className='model-option-label';
  label.textContent=model.name;
  const mark=document.createElement('span');
  mark.className='model-option-check';
  mark.setAttribute('aria-hidden','true');
  mark.textContent=selected?'✓':'';
  option.append(label,mark);
  option.addEventListener('click',()=>chooseModel(model.id));
  modelMenu.append(option);
 }
}
modelTrigger.addEventListener('click',()=>{
 if(modelMenu.hidden)openModelMenu('none');else closeModelMenu();
});
modelTrigger.addEventListener('keydown',event=>{
 if(event.key==='ArrowDown'||event.key==='ArrowUp'){
  event.preventDefault();
  if(modelMenu.hidden)openModelMenu(event.key==='ArrowUp'?'last':'first');
  else focusModelOption(event.key==='ArrowUp'?-1:0);
 }else if(event.key==='Escape'){closeModelMenu();}
});
modelMenu.addEventListener('keydown',event=>{
 const options=[...modelMenu.querySelectorAll('.model-picker-option')];
 const index=options.indexOf(document.activeElement);
 if(event.key==='ArrowDown'||event.key==='ArrowUp'){
  event.preventDefault();focusModelOption(index+(event.key==='ArrowDown'?1:-1));
 }else if(event.key==='Home'||event.key==='End'){
  event.preventDefault();focusModelOption(event.key==='Home'?0:options.length-1);
 }else if(event.key==='Escape'||event.key==='Tab'){
  if(event.key==='Escape')event.preventDefault();
  closeModelMenu(event.key==='Escape');
 }
});
document.addEventListener('pointerdown',event=>{
 if(!modelPicker.contains(event.target))closeModelMenu();
});
renderModelMenu();
async function loadChatModels(){
 try{
  const response=await previewFetch('/api/models',{cache:'no-store'});
  if(!response.ok)throw new Error('model_list_unavailable');
  const payload=await response.json();
  if(!Array.isArray(payload.models))throw new Error('invalid_models');
  const ids=new Set();
  const models=payload.models.filter(model=>{
   if(typeof model.id!=='string'||typeof model.name!=='string'||ids.has(model.id))return false;
   ids.add(model.id);return true;
  });
  if(models.length){
   state.chatModels=models;
   if(!models.some(model=>model.id===state.chatModel))state.chatModel=models[0].id;
   $('#chat-model-label').textContent=models.find(model=>model.id===state.chatModel).name;
   renderModelMenu();
  }
 }catch(e){modelTrigger.title='Using the default Auto model';}
}
loadChatModels();
document.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>sendChat(button.dataset.example)));
