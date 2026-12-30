import test from "node:test";
import assert from "node:assert/strict";
import {createHandler,validateQuote,buildQuoteEmail,verifyTurnstile} from "../api/contact.js";
const q={name:"Preview Test",email:"",phone:"+34 600 000 000",message:"This is a mock enquiry",consent:"on",services:["Local removal"]};
const res=()=>({headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.code=code;return this;},json(body){this.body=body;return this;}});
test("phone-only and email-only enquiries accepted, invalid or incomplete ones rejected",()=>{
 assert.ok(validateQuote(q).quote);
 assert.ok(validateQuote({...q,phone:"",email:"test@example.com"}).quote);
 for(const patch of [{phone:""},{phone:"5"},{"email":"not email"},{"phone":"hello 123456"},{"consent":undefined},{"message":" "},{"pickup":{}},{"name":"x".repeat(121)},{services:["unknown"]},{services:"Storage"}])assert.equal(validateQuote({...q,...patch}).error,true,JSON.stringify(patch));
});
test("emails are escaped and reply-to is omitted unless a valid email is provided",()=>{
 const valid=validateQuote({...q,name:"<Test>\n",message:"<script>alert(1)</script>"}).quote;
 const mail=buildQuoteEmail(valid);
 assert.equal(mail.subject,"New Mr Move quote request from <Test>");
 assert.equal(mail.replyTo,undefined);assert.deepEqual(mail.to,["info@mrmove.es"]);
 assert.ok(mail.html.includes("&lt;script&gt;"));assert.ok(!mail.html.includes("<script>"));
 assert.equal(buildQuoteEmail(validateQuote({...q,email:"test@example.com"}).quote).replyTo,"test@example.com");
});
test("handler only sends valid enquiries and handles success, rejection, honeypot and unavailable delivery",async()=>{
 let sends=0;
 const handler=createHandler(async mail=>{sends++;assert.deepEqual(mail.to,["info@mrmove.es"]);return {data:{id:"mock"}};},async()=>({success:true}));
 for(const [request,code] of [[{method:"GET"},405],[{method:"POST",body:{...q,phone:""}},400],[{method:"POST",body:{...q,_gotcha:"bot"}},200],[{method:"POST",headers:{"content-length":"30000"},body:q},413],[{method:"POST",body:q},200]]) {
  const response=res();await handler(request,response);assert.equal(response.code,code);
 }
 assert.equal(sends,1);
 for(const [delivery,code] of [[{unconfigured:true},503],[{error:"Failed"},502],[{},502]]) {const response=res();await createHandler(async()=>delivery,async()=>({success:true}))({method:"POST",body:q},response);assert.equal(response.code,code);}
});

test("Turnstile rejects missing, failed and wrong-action tokens; no email is sent",async()=>{ 
 let sends=0; const send=async()=>{sends++;return {data:{id:"mock"}};};
 for(const [verify,code] of [[async()=>({success:false}),400],[async()=>({unavailable:true}),503]]) {
   const response=res();await createHandler(send,verify)({method:"POST",body:q},response);assert.equal(response.code,code);
 }
 assert.equal(sends,0);
 assert.equal((await verifyTurnstile("", "secret")).success,false);
 assert.equal((await verifyTurnstile("token","secret",async()=>({ok:true,json:async()=>({success:true,action:"wrong"})}))).success,false);
 assert.equal((await verifyTurnstile("token","secret",async()=>({ok:true,json:async()=>({success:true,action:"quote"})}))).success,true);
 assert.equal((await verifyTurnstile("token","")).unavailable,true);
});
