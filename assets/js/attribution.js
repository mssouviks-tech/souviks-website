(()=>{"use strict";
const STORAGE_KEY="souviks:attribution:v1";
const ATTRIBUTION_TTL_MS=90*24*60*60*1000;
const VISITOR_KEY="souviks:visitor-id:v1";
const UUID_PATTERN=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const createVisitorId=()=>{
 try{if(typeof window.crypto?.randomUUID==="function")return window.crypto.randomUUID()}catch{}
 return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,token=>{const r=Math.floor(Math.random()*16);return(token==="x"?r:(r&3)|8).toString(16)});
};
const getVisitorId=()=>{
 const now=Date.now();
 try{
  const parsed=JSON.parse(window.localStorage.getItem(VISITOR_KEY)||"null");
  const age=now-Number(parsed?.updatedAt);
  if(parsed&&UUID_PATTERN.test(String(parsed.id||""))&&Number.isFinite(age)&&age>=0&&age<=ATTRIBUTION_TTL_MS)return parsed.id;
 }catch{}
 const id=createVisitorId();
 try{window.localStorage.setItem(VISITOR_KEY,JSON.stringify({id,updatedAt:now}))}catch{}
 return id;
};
const ALLOWED_CHANNELS=new Set(["organic_search","paid_search","paid_social","paid_media","social","referral","email","direct","whatsapp","phone","offline","unknown","other"]);
let memoryState=null;
const clean=(value,max=120)=>String(value??"").replace(/https?:\/\/\S+/gi,"").replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/[<>]/g,"").trim().slice(0,max);
const safePath=value=>{try{return new URL(value,window.location.origin).pathname.slice(0,500)||"/"}catch{return "/"}};
const safeHost=value=>{try{return new URL(value).hostname.toLowerCase().slice(0,160)}catch{return ""}};
const sameSiteHost=(left,right)=>{const normalize=value=>String(value||"").toLowerCase().replace(/^www\./,"");const a=normalize(left),b=normalize(right);return Boolean(a&&b&&(a===b||a.endsWith("."+b)||b.endsWith("."+a)))};
const sanitizeTouch=touch=>({
 channel:ALLOWED_CHANNELS.has(touch?.channel)?touch.channel:"unknown",
 source:clean(touch?.source,120)||"unknown",
 medium:clean(touch?.medium,120)||"unknown",
 campaign:clean(touch?.campaign,120),
 term:clean(touch?.term,120),
 content:clean(touch?.content,120),
 referrer_host:clean(touch?.referrer_host,160),
 landing_page:safePath(touch?.landing_page||"/")
});
const readState=()=>{if(memoryState)return memoryState;try{const raw=window.localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==="object"&&parsed.firstTouch&&parsed.lastTouch&&Number.isFinite(Number(parsed.updatedAt))&&Date.now()-Number(parsed.updatedAt)>=0&&Date.now()-Number(parsed.updatedAt)<=ATTRIBUTION_TTL_MS){memoryState={firstTouch:sanitizeTouch(parsed.firstTouch),lastTouch:sanitizeTouch(parsed.lastTouch),updatedAt:Number(parsed.updatedAt)};return memoryState}}}catch{}return null};
const saveState=state=>{memoryState={...state,updatedAt:Date.now()};try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify(memoryState))}catch{}};
const inferChannel=(source,medium,clickId)=>{
 const s=String(source||"").toLowerCase(),m=String(medium||"").toLowerCase();
 if(clickId==="gclid"||clickId==="msclkid"||/^(cpc|ppc|paid.?search|sem)$/.test(m))return "paid_search";
 if(clickId==="fbclid"||clickId==="ttclid"||/paid.?social|social.?paid/.test(m))return "paid_social";
 if(/email/.test(m))return "email";
 if(/organic/.test(m))return "organic_search";
 if(/social/.test(m))return "social";
 if(/^(display|banner|cpm|paid|paid.?media|ads)$/.test(m))return "paid_media";
 if(/^(google|bing|yahoo|duckduckgo|baidu|yandex)$/.test(s)&&m==="organic")return "organic_search";
 return source||medium?"other":"direct";
};
const detectTouch=()=>{
 const currentUrl=new URL(window.location.href),params=currentUrl.searchParams;
 let source=clean(params.get("utm_source"),120),medium=clean(params.get("utm_medium"),120);
 const campaign=clean(params.get("utm_campaign"),120),term=clean(params.get("utm_term"),120),content=clean(params.get("utm_content"),120);
 let clickId="";
 if(params.has("gclid")){source=source||"google";medium=medium||"cpc";clickId="gclid"}
 else if(params.has("msclkid")){source=source||"microsoft";medium=medium||"cpc";clickId="msclkid"}
 else if(params.has("fbclid")){source=source||"facebook";medium=medium||"paid_social";clickId="fbclid"}
 else if(params.has("ttclid")){source=source||"tiktok";medium=medium||"paid_social";clickId="ttclid"}
 const referrerHost=safeHost(document.referrer),siteHost=window.location.hostname.toLowerCase();
 let channel=inferChannel(source,medium,clickId);
 const hasCampaignTouch=Boolean(source||medium||campaign||term||content||clickId);
 const internalNavigation=Boolean(referrerHost&&sameSiteHost(referrerHost,siteHost)&&!hasCampaignTouch);
 if(!hasCampaignTouch&&referrerHost&&!sameSiteHost(referrerHost,siteHost)){
  if(/(^|\.)((google|bing|yahoo|duckduckgo|baidu|yandex)\.[a-z.]+)$/.test(referrerHost)){
   channel="organic_search";
   source=(referrerHost.match(/(google|bing|yahoo|duckduckgo|baidu|yandex)/)||[])[1]||referrerHost;
   medium="organic";
  }else{channel="referral";source=referrerHost;medium="referral"}
 }
 if(channel==="direct"){source=source||"direct";medium=medium||"none"}
 if(source&&!medium)medium="unknown";
 return {...sanitizeTouch({channel,source:source||"unknown",medium:medium||"unknown",campaign,term,content,referrer_host:sameSiteHost(referrerHost,siteHost)?"":referrerHost,landing_page:currentUrl.pathname}),internalNavigation};
};
const currentTouch=detectTouch();
let state=readState();
if(!state){const initialTouch=sanitizeTouch(currentTouch);state={firstTouch:initialTouch,lastTouch:initialTouch};saveState(state)}
else if(!currentTouch.internalNavigation){state={firstTouch:state.firstTouch,lastTouch:sanitizeTouch(currentTouch)};saveState(state)}
const getPayload=()=>{
 const latest=sanitizeTouch(state?.lastTouch||currentTouch);
 const first=sanitizeTouch(state?.firstTouch||currentTouch);
 const effective=latest;
 const path=safePath(window.location.pathname);
 return {
  visitor_id:getVisitorId(),
  source_channel:effective.channel,source:effective.source,medium:effective.medium,campaign:effective.campaign||null,term:effective.term||null,content:effective.content||null,referrer_host:effective.referrer_host||null,landing_page:effective.landing_page||path,conversion_page:path,
  first_touch_channel:first.channel,first_touch_source:first.source,first_touch_medium:first.medium,first_touch_campaign:first.campaign||null,first_touch_term:first.term||null,first_touch_content:first.content||null,first_touch_referrer_host:first.referrer_host||null,first_touch_landing_page:first.landing_page,
  last_touch_channel:latest.channel,last_touch_source:latest.source,last_touch_medium:latest.medium,last_touch_campaign:latest.campaign||null,last_touch_term:latest.term||null,last_touch_content:latest.content||null,last_touch_referrer_host:latest.referrer_host||null,last_touch_landing_page:latest.landing_page
 };
};
const plain=(value,max=4000)=>String(value??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g," ").replace(/[<>]/g,"").trim().slice(0,max);
const fullPlain=value=>String(value??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g," ").replace(/[<>]/g,"").trim();
const recordLead=async(reference,leadType,details={})=>{
 const ref=clean(reference,60),type=clean(leadType,40);
 if(!/^(ENQ|RFQ)-[0-9]{10,20}$/.test(ref)||!["contact","request_part","rfq_guest"].includes(type))return {recorded:false,reason:"invalid_reference_or_type"};
 try{
  if(typeof supabaseClient==="undefined"||!supabaseClient?.rpc)return {recorded:false,reason:"analytics_unavailable"};
  const sourceDetails=details&&typeof details==="object"?details:{};
  const itemLabels=[["Vehicle",sourceDetails.vehicle],["Urgency",sourceDetails.urgency],["Part number",sourceDetails.partnumber||sourceDetails.part_number],["Requirement",sourceDetails.requirement],["Message",sourceDetails.message],["Location",sourceDetails.location],["Requested items",sourceDetails.rfq_items]];
  const leadDetails=sourceDetails.lead_details?fullPlain(sourceDetails.lead_details):plain(itemLabels.filter(([label,value])=>value).map(([label,value])=>label+": "+String(value)).join("\n"),4000);
  const p_details={
   customer_name:plain(sourceDetails.name||sourceDetails.customer_name,120),
   customer_phone:plain(sourceDetails.phone||sourceDetails.customer_phone,40),
   customer_email:plain(sourceDetails.email||sourceDetails.customer_email,254),
   company:plain(sourceDetails.company,160),
   lead_details:leadDetails
  };
  const {data,error}=await supabaseClient.rpc("record_website_lead_details",{p_lead_reference:ref,p_lead_type:type,p_attribution:getPayload(),p_details});
  if(error){window.SouviksErrors?.log("[Souviks Attribution] Lead recording failed.",error,"warn");return {recorded:false,reason:"rpc_error"}}
  return data&&typeof data==="object"?data:{recorded:false,reason:"empty_response"};
 }catch(error){window.SouviksErrors?.log("[Souviks Attribution] Lead recording failed.",error,"warn");return {recorded:false,reason:"exception"}}
};
const recordContactIntent=async contactType=>{
 if(!["email","phone"].includes(contactType))return {recorded:false,reason:"invalid_contact_type"};
 try{
  if(typeof supabaseClient==="undefined"||!supabaseClient?.rpc)return {recorded:false,reason:"analytics_unavailable"};
  const payload=getPayload();
  const {data,error}=await supabaseClient.rpc("record_contact_intent",{
   p_visitor_id:payload.visitor_id,
   p_contact_type:contactType,
   p_page_path:safePath(window.location.pathname),
   p_attribution:payload
  });
  if(error){
   window.SouviksErrors?.log("[Souviks Attribution] Contact-intent recording failed.",error,"warn");
   return {recorded:false,reason:"rpc_error"};
  }
  return data&&typeof data==="object"?data:{recorded:false,reason:"empty_response"};
 }catch(error){
  window.SouviksErrors?.log("[Souviks Attribution] Contact-intent recording failed.",error,"warn");
  return {recorded:false,reason:"exception"};
 }
};
document.addEventListener("click",event=>{
 const anchor=event.target instanceof Element?event.target.closest("a[href]"):null;
 if(!anchor)return;
 const href=String(anchor.getAttribute("href")||"").trim().toLowerCase();
 const contactType=href.startsWith("mailto:")?"email":href.startsWith("tel:")?"phone":null;
 if(contactType)void recordContactIntent(contactType);
 const isWhatsApp=href.startsWith("https://wa.me/")||href.startsWith("https://api.whatsapp.com/send");
 if(isWhatsApp)window.souviksAnalytics?.trackEvent?.("whatsapp_click",{contact_type:"whatsapp"});
},true);

const approvedEcommerceRate=product=>{
 const candidate=product?.gst_rate_candidate&&typeof product.gst_rate_candidate==="object"?product.gst_rate_candidate:{};
 const rate=Number(product?.gst_rate_percent??candidate.total_rate_percent);
 const approved=product?.gst_rate_candidate_approved===true||
  (candidate.invoice_ready===true&&candidate.accountant_approval_required===false&&candidate.accountant_approval_status==="approved");
 if(![5,18].includes(rate)||!approved)return null;
 return rate;
};
const buildEcommercePayload=(entries,options={})=>{
 const source=Array.isArray(entries)?entries:[];
 const items=[];
 let grossPaise=0;
 let taxablePaise=0;
 let taxPaise=0;
 let financialsComplete=source.length>0;
 source.forEach((entry,index)=>{
  const product=entry?.product&&typeof entry.product==="object"?entry.product:entry;
  if(!product||typeof product!=="object")return;
  const quantityValue=Number(entry?.quantity??1);
  const quantity=Number.isSafeInteger(quantityValue)&&quantityValue>0?Math.min(quantityValue,9999):1;
  const itemId=clean(product.id,128);
  const itemName=clean(product.product_name||product.name,120);
  if(!itemId&&!itemName)return;
  const item={
   ...(itemId?{item_id:itemId}:{}),
   ...(itemName?{item_name:itemName}:{}),
   ...(clean(product.brand_name||product.brand,120)?{item_brand:clean(product.brand_name||product.brand,120)}:{}),
   ...(clean(product.part_number||product.partNumber||product.manufacturer_part_number,120)?{item_variant:clean(product.part_number||product.partNumber||product.manufacturer_part_number,120)}:{}),
   ...(clean(product.category_name||product.category,120)?{item_category:clean(product.category_name||product.category,120)}:{}),
   ...(clean(product.subcategory_name||product.subcategory,120)?{item_category2:clean(product.subcategory_name||product.subcategory,120)}:{}),
   ...(options.listId?{item_list_id:clean(options.listId,100)}:{}),
   ...(options.listName?{item_list_name:clean(options.listName,100)}:{}),
   ...(Number.isSafeInteger(Number(entry?.index??index))?{index:Number(entry?.index??index)}:{}),
   quantity
  };
  const grossUnit=Number(product.selling_price);
  const rate=approvedEcommerceRate(product);
  if(Number.isFinite(grossUnit)&&grossUnit>0&&rate!==null){
   const grossLinePaise=Math.round(grossUnit*100)*quantity;
   const taxableLinePaise=Math.round(grossLinePaise*10000/(10000+Math.round(rate*100)));
   const taxLinePaise=grossLinePaise-taxableLinePaise;
   item.price=taxableLinePaise/100/quantity;
   grossPaise+=grossLinePaise;
   taxablePaise+=taxableLinePaise;
   taxPaise+=taxLinePaise;
  }else{
   financialsComplete=false;
  }
  items.push(item);
 });
 const params={...(options.eventParams&&typeof options.eventParams==="object"?options.eventParams:{}),currency:"INR",items};
 if(options.includeValue!==false&&financialsComplete&&items.length){
  params.value=taxablePaise/100;
  if(options.includeTax===true)params.tax=taxPaise/100;
 }
 return {
  params,
  grossValue:grossPaise/100,
  netValue:taxablePaise/100,
  taxValue:taxPaise/100,
  financialsComplete:financialsComplete&&items.length===source.length&&items.length>0
 };
};
const trackEcommerceEvent=(eventName,entries,options={})=>{
 const result=buildEcommercePayload(entries,options);
 if(result.params.items.length)window.souviksAnalytics?.trackEvent?.(eventName,result.params);
 return result;
};
window.SouviksEcommerceAnalytics=Object.freeze({buildPayload:buildEcommercePayload,track:trackEcommerceEvent});

window.SouviksAttribution={getPayload,recordLead,recordContactIntent};
})();