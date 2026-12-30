const required=(value,max)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
const optional=(value,max)=>value===undefined||value===null||value===""||typeof value==="string"&&value.length<=max;
const escapeHtml=value=>String(value??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
const validEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPhone=value=>/^[+\d\s().-]+$/.test(value)&&value.replace(/\D/g,"").length>=6&&value.replace(/\D/g,"").length<=18;
const allowedServices=new Set(["Local removal","International move","Storage","Packing","Crane service","House clearance"]);
export function validateQuote(body) {
  if(!body || typeof body!=="object" || Array.isArray(body))return {error:true};
  if(body._gotcha)return {spam:true};
  const limits={name:120,email:254,phone:60,move_date:20,pickup:150,delivery:150,property_type:80,storage:80,message:3000};
  if(!Object.entries(limits).every(([key,max])=>optional(body[key],max))||
    !required(body.name,120)||!required(body.message,3000)||body.consent!=="on") return {error:true};
  const q=Object.fromEntries(Object.keys(limits).map(key=>[key,(body[key]??"").trim()]));
  if((q.email&&!validEmail(q.email))||(q.phone&&!validPhone(q.phone))||(!q.email&&!q.phone))return {error:true};
  if(body.services!==undefined && (!Array.isArray(body.services)||body.services.length>allowedServices.size||body.services.some(value=>!allowedServices.has(value))))return {error:true};
  q.services=[...new Set(body.services||[])];
  return {quote:q};
}
export function buildQuoteEmail(q) {
  const values=[
    ["Name",q.name],["Email",q.email],["Phone / WhatsApp",q.phone],["Preferred move date",q.move_date],
    ["Moving from",q.pickup],["Moving to",q.delivery],["Property type",q.property_type],["Storage",q.storage],["Services",q.services.join(", ")],["Message",q.message]
  ];
  const text="New Mr Move quote request\n\n"+values.map(([k,v])=>k+": "+(v||"Not provided")).join("\n");
  const html="<h2>New Mr Move quote request</h2>"+values.map(([k,v])=>"<p><strong>"+escapeHtml(k)+":</strong> "+escapeHtml(v||"Not provided").replaceAll("\n","<br>")+"</p>").join("");
  return {from:"Mr Move Website <quotes@mail.mrmove.es>",to:["info@mrmove.es"],...(q.email?{replyTo:q.email}:{}),subject:"New Mr Move quote request from "+q.name.replace(/[\r\n]/g," "),html,text};
}
const sendWithResend=async email=>{
  if(!process.env.RESEND_API_KEY)return {unconfigured:true};
  const {Resend}=await import("resend");
  return new Resend(process.env.RESEND_API_KEY).emails.send(email);
};
export function createHandler(send=sendWithResend) {
  return async function handler(req,res) {
    res.setHeader("Cache-Control","no-store");
    if(req.method!=="POST") {res.setHeader("Allow","POST");return res.status(405).json({ok:false,error:"Method not allowed."});}
    try {
      if(Number(req.headers?.["content-length"])>24000)return res.status(413).json({ok:false,error:"Request is too large."});
      const result=validateQuote(req.body);
      if(result.spam)return res.status(200).json({ok:true});
      if(result.error)return res.status(400).json({ok:false,error:"Please provide a name, valid contact details, message and consent."});
      const delivery=await send(buildQuoteEmail(result.quote));
      if(delivery?.unconfigured)return res.status(503).json({ok:false,error:"Contact service unavailable."});
      if(delivery?.error||!delivery?.data?.id)return res.status(502).json({ok:false,error:"Email failed to send."});
      return res.status(200).json({ok:true});
    } catch {return res.status(500).json({ok:false,error:"Server error. Please call or WhatsApp us directly."});}
  };
}
export default createHandler();
