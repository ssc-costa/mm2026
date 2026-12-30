export default function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="GET")return res.status(405).json({ok:false});
  const sitekey=process.env.TURNSTILE_SITE_KEY;
  if(!sitekey||!process.env.TURNSTILE_SECRET_KEY)return res.status(503).json({ok:false});
  return res.status(200).json({sitekey});
}
