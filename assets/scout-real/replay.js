
// Replay only: same renderer, CSS, mascot keyframes and real saved candidates.
(()=>{
 const full=structuredClone(window.SCOUT_PREVIEW_SNAPSHOT['fixup.json'].items);
 const held=full.slice(0,10),baseline=full.slice(10);let timers=new Set(),paused=parent!==window,ready=false,run=0,started=false;
 const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id};
 function clear(){timers.forEach(clearTimeout);timers.clear();scout.cancel();run++}
 const pauseStyle=document.createElement('style');
 pauseStyle.textContent='html[data-playback="paused"] *,html[data-playback="paused"] *::before,html[data-playback="paused"] *::after{animation-play-state:paused!important}';
 document.head.append(pauseStyle);
 document.documentElement.dataset.playback='paused';
 let lastStopped=null;
 function syncPlayback(){
  const stopped=paused||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(stopped===lastStopped)return;lastStopped=stopped;
  document.documentElement.dataset.playback=stopped?'paused':'playing';
  if(stopped)clear();else start();
  parent.postMessage({type:'scout:playback',state:stopped?'paused':'playing'},location.origin);
 }
 function parentEvent(event,extra={}){parent.postMessage({type:'scout:phase',phase:event,...extra},location.origin)}
 function type(node,text,done){let n=0;const token=run;function step(){if(token!==run)return;node.textContent=text.slice(0,++n);if(node===document.querySelector('#chat-input'))node.value=text.slice(0,n);if(n<text.length)later(step,node.id==='chat-input'?42:24);else done?.()}step()}
 function reset(){
  state.base.fixup=structuredClone(baseline);state.extra.fixup.clear();state.fresh.clear();state.selected.clear();state.chatHistory=[];state.chatBusy=false;
  state.feedReady=true;state.feedOK=true;state.liveCount=Math.max(0,(window.SCOUT_PREVIEW_SNAPSHOT.liveCount||0)-held.length);
  document.querySelector('#chat-messages').replaceChildren();addMessage('assistant','Hi, I am Scout.\nTell me which creators to find or what message to draft.');
  document.querySelector('#chat-input').value='';document.querySelector('#chat-send').disabled=false;
  changeRegion('core');refreshNumbers();document.querySelector('#table-container').scrollTop=0;
 }
 function start(){
  if(!ready||paused||document.hidden)return;clear();reset();parentEvent('overview');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  later(()=>{
   for(const row of held)state.extra.fixup.set(row.handle,{...row,origin:'live'});
   // Native update computes the actual number's bounding rect and triggers +10 at impact.
   refreshNumbers();
   later(()=>{for(const row of held)state.fresh.set(row.handle,Date.now()+6500);changeRegion('fixup');state.sort='followers_desc';draw();document.querySelector('#table-container').scrollTop=0;parentEvent('added',{count:held.length,total:full.length})},1560);
  },350);
  later(()=>{
   parentEvent('chat');const input=document.querySelector('#chat-input');
   type(input,'Draft a collaboration DM for the new Japanese creators.',()=>{
    later(()=>{
     const prompt=input.value;input.value='';addMessage('user',prompt);const response=addMessage('assistant','Preparing a reply…');response.classList.add('is-thinking');
     later(()=>{response.classList.remove('is-thinking');const body=response.querySelector('.message-body');type(body,'Here is a draft for Japanese creators.\n\nこんにちは。韓国でのコラボについて、ご相談したくご連絡しました。\n\nHello! We would love to discuss a collaboration in Korea.\n\nAdd your company and the collaboration details.\n\nRecorded demo only; no AI call or DM was sent.',()=>{document.querySelector('#chat-messages').scrollTop=document.querySelector('#chat-messages').scrollHeight;parentEvent('answered')})},900)
    },450)
   });
  },6500);
  later(()=>parentEvent('overview'),21000);later(start,25000);
 }
 function onReady(){if(ready)return;ready=true;if(!started){reset();started=true;}document.documentElement.dataset.scoutReady='true';parent.postMessage({type:'scout:ready'},location.origin);syncPlayback()}addEventListener('scout:ready',onReady);if(window.scoutPreviewReady)onReady();
 addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==parent)return;
  if(event.data==='scout:pause'){paused=true;syncPlayback()}
  if(event.data==='scout:play'||event.data==='scout:replay'){paused=false;syncPlayback()}
 });
 document.addEventListener('visibilitychange',syncPlayback);
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',syncPlayback);
})();
