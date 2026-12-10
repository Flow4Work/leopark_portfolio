const {createHmac}=require('node:crypto');
const GEO_HEADERS=['x-vercel-ip-country','x-vercel-ip-city'];
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const pages=/^\/(?:eng(?:\/|$))?(?:law-project|kol-scout|instagram-card-agent|kokochizu|tonament|chiklink|ownerbe)?\/?$/;

function clientCategories(headers){
 const ua=String(headers['user-agent']||'');
 const os=/iPhone|iPad|iPod/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Other';
 const browser=/Edg(?:e|A|iOS)?\//.test(ua)?'Edge':/Firefox\/|FxiOS\//.test(ua)?'Firefox':/Chrome\/|CriOS\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Other';
 const device=/iPad|Tablet|Android(?!.*Mobile)/.test(ua)?'Tablet':/Mobile|iPhone|iPod/.test(ua)?'Mobile':os==='Other'?'Other':'Desktop';
 return {os,browser,device};
}
function referrerHost(value){
 if(typeof value!=='string'||value.length>253)return '';
 return /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]{2,63}$/i.test(value)?value.toLowerCase():'';
}
const recent=new Map();
// Coalesce a navigation beacon with the fetch already delivering that same event.
// This is a bounded optimization; the collector's unique ID remains authoritative.
const deliveries=new Map();
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST'){res.setHeader('Allow','POST');res.statusCode=405;return res.end()}
 try{
  const origin=new URL(req.headers.origin||'');
  if(origin.protocol!=='https:'||origin.host!==req.headers.host||!/^leopark-portfolio(?:-[a-z0-9-]+)?\.vercel\.app$/.test(origin.hostname)||req.headers['sec-fetch-site']==='cross-site'){res.statusCode=403;return res.end()}
 }catch{res.statusCode=403;return res.end()}
 const secret=process.env.LEGAL_PORTFOLIO_RELAY_SECRET;
 if(!secret||secret.length<32){res.statusCode=503;return res.end()}
 let raw='';
 if(Number(req.headers['content-length'])>2000){res.statusCode=413;return res.end()}
 try{
  if(req.body!==undefined)raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);
  else for await(const chunk of req){raw+=chunk.toString('utf8');if(Buffer.byteLength(raw)>2000){res.statusCode=413;return res.end()}}
  if(Buffer.byteLength(raw)>2000){res.statusCode=413;return res.end()}
 }catch{res.statusCode=400;return res.end()}
 let event;
 try{
  const input=JSON.parse(raw);
  if(!['visit','view_step','dwell'].includes(input.action)||typeof input.id!=='string'||!uuid.test(input.id)||typeof input.visitorId!=='string'||!uuid.test(input.visitorId)||typeof input.page!=='string'||!pages.test(input.page))throw Error();
  const {id,visitorId,page,action}=input;
  event={id,visitorId,page,action,detail:''};
  if(action==='visit'){
   event.detail=JSON.stringify({type:'visit',referrer:referrerHost(input.referrer),...clientCategories(req.headers)});
  }else if(action==='dwell'){
   if(!Number.isInteger(input.seconds)||input.seconds<1||input.seconds>1800)throw Error();
   // The existing collector stores location events separately from visit and click totals.
   event.action='location';
   event.detail=JSON.stringify({type:'dwell',seconds:input.seconds});
  }else{
   if(typeof input.detail!=='string'||input.detail.length>150||!/^[\p{L}\p{N} .:↗-]+$/u.test(input.detail))throw Error();
   event.detail=input.detail;
  }
 }catch{res.statusCode=400;return res.end()}
 const ip=req.headers['x-vercel-forwarded-for'];
 if(typeof ip!=='string'||ip.length>100){res.statusCode=503;return res.end()}
 const now=Date.now(),entry=recent.get(ip);
 if(entry&&now-entry.at<60000){if(++entry.count>60){res.statusCode=429;return res.end()}}else recent.set(ip,{at:now,count:1});
 while(recent.size>1000)recent.delete(recent.keys().next().value);
 // The collector's signed relay expects an address for deduplication and rate limiting.
 // Use a daily pseudonym for analytics. Country, city and Korean district
 // inputs come from Vercel, without forwarding the original address or coordinates.
 const day=new Date(now).toISOString().slice(0,10);
 const networkKey=createHmac('sha256',secret).update('portfolio-network\n'+day+'\n'+ip).digest('hex').slice(0,28);
 const visitor={'x-vercel-forwarded-for':'fd00:'+networkKey.match(/.{4}/g).join(':')};
 for(const key of GEO_HEADERS){const value=req.headers[key];if(typeof value==='string'&&value.length<=200)visitor[key]=value}
 if(visitor['x-vercel-ip-country']==='KR'){
  const region=req.headers['x-vercel-ip-country-region'];
  const postalCode=req.headers['x-vercel-ip-postal-code'];
  if(typeof region==='string'&&/^\d{2}$/.test(region))visitor['x-vercel-ip-country-region']=region;
  if(typeof postalCode==='string'&&/^\d{5}$/.test(postalCode)&&postalCode!=='03141')visitor['x-vercel-ip-postal-code']=postalCode;
 }
 const body=JSON.stringify({event,visitor}),timestamp=String(now);
 const signature=createHmac('sha256',secret).update(timestamp+'\n'+body).digest('hex');
 const deliveryKey=ip+'|'+event.id;
 let delivery=deliveries.get(deliveryKey);
 if(delivery&&now-delivery.at>=120000){deliveries.delete(deliveryKey);delivery=null}
 if(!delivery){
  delivery={at:now,promise:(async()=>{try{
   const upstream=await fetch('https://law-lake-theta.vercel.app/api/portfolio-activity',{
   method:'POST',headers:{'content-type':'application/json',origin:'https://leopark-portfolio.vercel.app','x-law-relay-time':timestamp,'x-law-relay-signature':signature},body,signal:AbortSignal.timeout(12000),redirect:'error'
  });
   return upstream.status;
  }catch{return 503}})()};
  deliveries.set(deliveryKey,delivery);
  while(deliveries.size>1000)deliveries.delete(deliveries.keys().next().value);
 }
 const status=await delivery.promise;
 if(status!==204&&deliveries.get(deliveryKey)===delivery)deliveries.delete(deliveryKey);
 res.statusCode=status;if(status===429)res.setHeader('Retry-After','60');return res.end();
};
