const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto'),{Readable}=require('node:stream');
const key='isolated-portfolio-relay-test-key-at-least-32-characters';
async function check(){
 const source=fs.readFileSync('portfolio-activity.js','utf8'),sent=[],clicks=[];
 const storage=new Map(),lifecycle={},window={crypto,addEventListener:(name,fn)=>lifecycle[name]=fn};
 const context={window,crypto,Uint8Array,Array,URL,console,AbortController,setTimeout,clearTimeout,location:{hostname:'leopark-portfolio.vercel.app',protocol:'https:',pathname:'/law-project'},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},localStorage:{removeItem(){}},document:{referrer:'https://example.net/path?private=1',addEventListener:(name,fn)=>{if(name==='click'||name==='auxclick')clicks.push(fn)}},navigator:{sendBeacon:()=>{throw Error('Must not use an unacknowledged beacon')}},fetch:async(url,options)=>{sent.push({url,options});return {ok:true}}};
 vm.runInNewContext(source,context);vm.runInNewContext(source,context);assert.equal(sent.length,1);assert.equal(clicks.length,2);
 const first=JSON.parse(sent[0].options.body);assert.equal(sent[0].url,'/api/portfolio-events');assert.equal(first.page,'/law-project');assert.equal(first.action,'visit');assert.equal(first.visitorId,storage.get('portfolio-visitor-v1'));assert.equal(first.referrer,'example.net');
 clicks[0]({target:{closest:selector=>selector==='a.work-card-link'?{querySelector:()=>({textContent:'Law Map'})}:null}});
 assert.equal(sent.length,2);const second=JSON.parse(sent[1].options.body);assert.equal(second.action,'view_step');assert.notEqual(first.id,second.id);assert.equal(first.visitorId,second.visitorId);
 assert.equal(second.detail,'프로젝트 소개: Law Map');
 const service={getAttribute:()=> 'Law Map'},serviceTarget={closest:s=>s.includes('a[data-activity-service]')?service:null};
 clicks[0]({type:'click',target:serviceTarget});assert.equal(JSON.parse(sent.at(-1).options.body).detail,'서비스 열기: Law Map');
 clicks[1]({type:'auxclick',button:1,target:serviceTarget});assert.equal(sent.length,4);
 clicks[1]({type:'auxclick',button:2,target:serviceTarget});assert.equal(sent.length,4);
 assert.match(fs.readFileSync('law-project.html','utf8'),/data-activity-service="Law Map"/);
 const retryBodies=[],timers=[];
 const idleWindow={crypto,addEventListener:()=>{}};
 vm.runInNewContext(source,{...context,window:idleWindow,setTimeout:(fn,ms)=>{if(ms<15000)timers.push(fn);return fn},clearTimeout:()=>{},fetch:async(url,options)=>{retryBodies.push(options.body);return {ok:retryBodies.length===3,status:503}}});
 for(let i=0;i<3;i++){await new Promise(resolve=>setImmediate(resolve));timers.shift()?.()}
 assert.equal(retryBodies.length,3);assert.equal(new Set(retryBodies).size,1);
 let rejected=0;
 vm.runInNewContext(source,{...context,window:{crypto,addEventListener:()=>{}},setTimeout:()=>0,clearTimeout:()=>{},fetch:async()=>{rejected++;return {ok:false,status:400}}});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(rejected,1);
 const preview=[];
 vm.runInNewContext(source,{...context,window:{crypto,addEventListener:()=>{}},location:{...context.location,hostname:'leopark-portfolio-preview.vercel.app'},fetch:async()=>{preview.push(1);return {ok:true}}});assert.equal(preview.length,0);
 const beforeRestore=sent.length;lifecycle.pageshow({persisted:false});assert.equal(sent.length,beforeRestore);
 lifecycle.pageshow({persisted:true});assert.equal(sent.length,beforeRestore+1);assert.equal(JSON.parse(sent.at(-1).options.body).action,'visit');
 for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){const html=fs.readFileSync(file,'utf8');if(html.includes('portfolio-activity.js'))assert(html.indexOf('portfolio-activity.js')<html.indexOf('</head>'),file+' must start tracking in the head')}
 const lifecycle2={},inflight=[],beacons=[];
 vm.runInNewContext(source,{...context,window:{crypto,addEventListener:(name,fn)=>lifecycle2[name]=fn},setTimeout:()=>0,clearTimeout:()=>{},Blob,navigator:{sendBeacon:(url,body)=>{beacons.push(body);return true}},fetch:async(url,request)=>{inflight.push(request.body);return new Promise(()=>{})}});
 lifecycle2.pagehide();lifecycle2.pagehide();assert.equal(beacons.length,1);assert.equal(await beacons[0].text(),inflight[0]);
 const limitedLifecycle={},retryTimers=[];let attempts=0;
 vm.runInNewContext(source,{...context,window:{crypto,addEventListener:(name,fn)=>limitedLifecycle[name]=fn},setTimeout:(fn,ms)=>{if(ms<15000)retryTimers.push(fn);return fn},clearTimeout:()=>{},fetch:async()=>{attempts++;return {ok:false,status:503}}});
 for(let i=0;i<3;i++){await new Promise(resolve=>setImmediate(resolve));retryTimers.shift()?.()}
 for(let i=0;i<10;i++)limitedLifecycle.online();await new Promise(resolve=>setImmediate(resolve));assert.equal(attempts,3);
 const beforeFetch=global.fetch,beforeKey=process.env.LEGAL_PORTFOLIO_RELAY_SECRET;
 process.env.LEGAL_PORTFOLIO_RELAY_SECRET=key;const handler=require('../api/portfolio-events.js');let forwarded=0;
 global.fetch=async(url,options)=>{forwarded++;assert.equal(url,'https://law-lake-theta.vercel.app/api/portfolio-activity');const at=options.headers['x-law-relay-time'];assert.equal(options.headers['x-law-relay-signature'],crypto.createHmac('sha256',key).update(at+'\n'+options.body).digest('hex'));const data=JSON.parse(options.body);assert.equal(data.visitor['x-vercel-forwarded-for'],'203.0.113.8');assert.equal(data.visitor['x-visitor-ip'],undefined);assert.equal(data.visitor['x-vercel-ip-country'],'KR');assert.equal(data.visitor['x-vercel-ip-country-region'],'11');assert.equal(data.visitor['x-vercel-ip-postal-code'],'06090');assert.equal(data.visitor['x-vercel-ip-latitude'],'37.5');assert.deepEqual(JSON.parse(data.event.detail),{type:'visit',referrer:'example.net',os:'Windows',browser:'Edge',device:'Desktop'});return {status:204}};
 const send=async({origin='https://leopark-portfolio.vercel.app',body=JSON.stringify(first),parsed=false,method='POST',postal='06090',ip='203.0.113.8'}={})=>{
  const request=Readable.from([body]);request.method=method;request.headers={origin,host:'leopark-portfolio.vercel.app','x-vercel-forwarded-for':ip,'x-vercel-ip-country':'KR','x-vercel-ip-country-region':'11','x-vercel-ip-postal-code':postal,'x-vercel-ip-latitude':'37.5','x-visitor-ip':'forged','user-agent':'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0.0 Edg/131.0.0'};if(parsed)request.body=body;
  const response={headers:{},setHeader(k,v){this.headers[k]=v},end(){}};await handler(request,response);return response;
 };
 try{
  const results=await Promise.all([send(),send({parsed:true})]);assert(results.every(r=>r.statusCode===204));assert.equal(forwarded,1);
  assert.equal((await send()).statusCode,204);assert.equal(forwarded,1);
  assert.equal((await send({origin:'https://bad.example'})).statusCode,403);assert.equal((await send({method:'GET'})).statusCode,405);
  assert.equal((await send({body:'{bad'})).statusCode,400);assert.equal((await send({body:'x'.repeat(2001)})).statusCode,413);assert.equal(forwarded,1);
  let dwell;
  global.fetch=async(url,options)=>{const packet=JSON.parse(options.body);dwell=packet.event;assert.equal(packet.visitor['x-vercel-ip-postal-code'],'03141');assert.equal(packet.visitor['x-vercel-forwarded-for'],'2001:db8::2');return {status:204}};
  assert.equal((await send({postal:'03141',ip:'2001:db8::2',body:JSON.stringify({...first,id:crypto.randomUUID(),action:'dwell',seconds:12})})).statusCode,204);
  assert.equal(dwell.action,'location');assert.deepEqual(JSON.parse(dwell.detail),{type:'dwell',seconds:12});
  const retryEvent=JSON.stringify({...first,id:crypto.randomUUID()});let upstreamAttempts=0;
  global.fetch=async()=>({status:++upstreamAttempts===1?503:204});
  assert.equal((await send({body:retryEvent})).statusCode,503);assert.equal((await send({body:retryEvent})).statusCode,204);assert.equal(upstreamAttempts,2);
 }finally{global.fetch=beforeFetch;if(beforeKey===undefined)delete process.env.LEGAL_PORTFOLIO_RELAY_SECRET;else process.env.LEGAL_PORTFOLIO_RELAY_SECRET=beforeKey}
 console.log('PASS: first-party visit, click and dwell requests, retries, signed relay for private IPv4 and IPv6 records, and request validation');
}
check().catch(error=>{console.error(error);process.exitCode=1});
