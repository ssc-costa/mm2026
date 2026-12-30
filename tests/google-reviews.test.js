import test from "node:test";
import assert from "node:assert/strict";
import handler,{GOOGLE_PLACE_ID} from "../api/google-reviews-config.js";
const response=()=>({setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;return this;}});
test("Google review widget is disabled unless expressly enabled with a browser key",t=>{
 const old={...process.env};t.after(()=>{for(const key of ["GOOGLE_REVIEWS_ENABLED","GOOGLE_MAPS_BROWSER_KEY"]){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}});
 process.env.GOOGLE_MAPS_BROWSER_KEY="AIza"+"x".repeat(35);delete process.env.GOOGLE_REVIEWS_ENABLED;let res=response();handler({method:"GET"},res);assert.deepEqual(res.body,{configured:false});
 process.env.GOOGLE_REVIEWS_ENABLED="true";res=response();handler({method:"GET"},res);assert.equal(res.body.configured,true);assert.equal(res.body.placeId,GOOGLE_PLACE_ID);
 process.env.GOOGLE_MAPS_BROWSER_KEY="server-secret";res=response();handler({method:"GET"},res);assert.deepEqual(res.body,{configured:false});
});
