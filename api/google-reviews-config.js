// The Google Maps browser key is deliberately public, not a server API key.
// Only configure a referrer- and API-restricted browser key, after approval of billing.
export const GOOGLE_PLACE_ID = "ChIJjS-0LDKtYw0RoA-CArdoIns";
export default function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="GET")return res.status(405).json({configured:false});
  const browserKey=process.env.GOOGLE_MAPS_BROWSER_KEY;
  if(process.env.GOOGLE_REVIEWS_ENABLED!=="true" || !browserKey || !/^AIza[\w-]{25,}$/.test(browserKey)) {
    return res.status(200).json({configured:false});
  }
  return res.status(200).json({configured:true, browserKey, placeId:GOOGLE_PLACE_ID});
}
