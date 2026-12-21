const { quote, availability, couponFor, claimCode, money, limited, badOrigin } = require("./_lib");
const { paypal, saveBooking } = require("./_paypal");
const cut=(v,n=200)=>String(v??"").slice(0,n);
const crypto=require("crypto");
// ---- Email verification: a 6-digit code is emailed; the browser only gets a signed token, never the code ----
const VKEY=()=>process.env.FORTUNE_SUPABASE_SERVICE_ROLE_KEY||process.env.PAYPAL_CLIENT_SECRET||"";
const nEmail=e=>String(e||"").trim().toLowerCase();
const vsig=(email,code,exp)=>crypto.createHmac("sha256",VKEY()).update("fsv1|"+nEmail(email)+"|"+String(code)+"|"+exp).digest("hex");
function vcheck(email,code,tok){const m=/^(\d{10,13})\.([a-f0-9]{64})$/.exec(String(tok||""));if(!m||!/^\d{6}$/.test(String(code||""))||!VKEY())return false;if(Number(m[1])<Date.now())return false;
 const a=Buffer.from(vsig(email,code,m[1]),"hex"),b=Buffer.from(m[2],"hex");return a.length===b.length&&crypto.timingSafeEqual(a,b);}
async function sendCode(email,code,lang){
 if(!process.env.RESEND_API_KEY)throw new Error("email_not_configured");
 const T={en:["Your Fortune Studio verification code","Enter this code on the website to confirm your email and continue to payment.","This code expires in 15 minutes. If you did not request it, you can ignore this email."],
  es:["Tu código de verificación de Fortune Studio","Escribe este código en el sitio web para confirmar tu correo y continuar al pago.","Este código vence en 15 minutos. Si no lo solicitaste, ignora este correo."],
  fr:["Votre code de vérification Fortune Studio","Saisissez ce code sur le site pour confirmer votre e-mail et continuer vers le paiement.","Ce code expire dans 15 minutes. Si vous ne l’avez pas demandé, ignorez cet e-mail."]}[lang]||null;
 const t=T||["Your Fortune Studio verification code","Enter this code on the website to confirm your email and continue to payment.","This code expires in 15 minutes. If you did not request it, you can ignore this email."];
 const html="<div style='background:#0c0c0e;padding:32px 12px;font-family:Arial,Helvetica,sans-serif'><div style='max-width:480px;margin:0 auto;background:#151515;border:1px solid #2c2620;border-radius:18px;overflow:hidden'>"+
  "<div style='padding:28px 24px 18px;text-align:center;border-bottom:1px solid #2c2620'><img src='https://www.fortunestudiollc.com/admin-logo.png' alt='Fortune Studio' width='150' style='display:inline-block;width:150px;height:auto'></div>"+
  "<div style='padding:28px 26px;color:#f4efe6;text-align:center'><h1 style='margin:0 0 10px;font-size:20px;font-weight:700;color:#f4efe6'>"+t[0]+"</h1><p style='margin:0 0 22px;color:#b9b2a8;font-size:15px;line-height:1.5'>"+t[1]+"</p>"+
  "<div style='display:inline-block;padding:16px 26px;border-radius:14px;background:linear-gradient(135deg,#f1d4bd,#bd8c65);color:#1a140f;font-size:32px;font-weight:800;letter-spacing:10px'>"+code+"</div>"+
  "<p style='margin:22px 0 0;color:#8d877e;font-size:13px;line-height:1.5'>"+t[2]+"</p></div>"+
  "<div style='padding:16px;text-align:center;color:#6f6a63;font-size:12px;border-top:1px solid #2c2620'>Fortune Studio LLC · Scranton, PA · 570-309-5776</div></div></div>";
 const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.MAIL_FROM||"Fortune Studio <onboarding@resend.dev>",to:[email],subject:code+" is your Fortune Studio code",text:"Your Fortune Studio verification code is "+code+".\n\n"+t[1]+"\n"+t[2]+"\n\nFortune Studio LLC · 570-309-5776",html})});
 if(!r.ok){console.error("verify email failed",r.status,(await r.text()).slice(0,200));throw new Error("email_failed")}
}

module.exports=async(req,res)=>{
 // GET = public PayPal Client ID (safe to expose, it is meant for the browser) so the PayPal button can load inside the site.
 if(req.method==="GET"){const id=process.env.PAYPAL_CLIENT_ID;if(!id)return res.status(503).json({error:"not_configured"});res.setHeader("Cache-Control","no-store");return res.status(200).json({clientId:id,env:(String(process.env.PAYPAL_ENV||process.env.PAYPAL_MODE||"").toLowerCase()==="live")?"live":"sandbox"});}
 if(req.method!=="POST")return res.status(405).end();
 if(badOrigin(req))return res.status(403).json({error:"forbidden"});
 let b0={};try{b0=typeof req.body==="string"?JSON.parse(req.body):req.body||{}}catch(e){}
 if(b0.action==="send_code"){
  if(limited(req,"verify-send",6,15*60*1000))return res.status(429).json({error:"too_many_requests"});
  const em=nEmail(b0.email);if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)||em.length>200)return res.status(400).json({error:"bad_email"});
  const code=String(crypto.randomInt(0,1000000)).padStart(6,"0"),exp=String(Date.now()+15*60*1000);
  try{await sendCode(em,code,cut(b0.lang,2))}catch(e){return res.status(502).json({error:"email_failed"})}
  return res.status(200).json({token:exp+"."+vsig(em,code,exp)});
 }
 if(b0.action==="check_code"){
  if(limited(req,"verify-check",20,15*60*1000))return res.status(429).json({error:"too_many_requests"});
  return vcheck(b0.email,b0.code,b0.token)?res.status(200).json({ok:true}):res.status(400).json({error:"bad_code"});
 }
 if(limited(req,"paypal-create",25,10*60*1000))return res.status(429).json({error:"too_many_requests"});
 try{
  const b=b0;
  const d=cut(b.date,10),today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York"}).format(new Date()),day=new Date(d+"T12:00:00Z");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d<today||day.getUTCDay()===1)throw new Error("Invalid date");
  if(!cut(b.name).trim()||!/^\S+@\S+\.\S+$/.test(cut(b.email))||cut(b.phone).replace(/\D/g,"").length!==10||!cut(b.address).trim())throw new Error("Missing customer details");
  if(b.inline===true&&!vcheck(b.email,b.vcode,b.vtok))return res.status(403).json({error:"email_not_verified"});
  const av=await availability();if(av.blocked.includes(d))return res.status(409).json({error:"taken"});
  const wins=av.windows[d];if(wins){const tv=Number(b.tv);if(!Number.isFinite(tv)||!wins.some(w=>tv>=w[0]&&tv<=w[1]))return res.status(409).json({error:"time"});}
  let coupon=null;
  if(cut(b.coupon,40).trim()&&String(b.pk)!=="w"){
   const c=await couponFor(b.coupon);if(!c.ok)return res.status(409).json({error:"coupon",reason:c.reason});
   if(!(await claimCode(c.code)))return res.status(409).json({error:"coupon",reason:"used"});coupon=c;
  }
  const q=await quote(b,coupon),label=day.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric",timeZone:"UTC"});
  const origin=req.headers.origin||"https://"+req.headers.host;
  const booking={
   app:"fortune",date:d,date_label:label,time:cut(b.time,20),service:q.label,
   subtotal:q.wd?"-":money(q.subtotal),tax:q.wd?"-":money(q.tax),total:q.wd?"Quote to be confirmed":money(q.total),
   paid_now:money(q.due),balance:q.wd?"Quote to be confirmed":money(q.balance),
   sale:q.sale||"-",coupon:coupon?coupon.code:"",coupon_id:coupon?coupon.id:"",
   discount:coupon?money(q.disc)+(coupon.amt>0?" ("+money(coupon.amt)+" off)":" ("+coupon.pct+"% off)"):"",
   delivery:b.delivery?"yes":"no",name:cut(b.name,100),phone:cut(b.phone,20),email:cut(b.email,200),address:cut(b.address,300),lang:cut(b.lang,2),
   amount:Number(q.due).toFixed(2),currency:"USD"
  };
  // inline = the PayPal button on our own page (popup over the site, nobody leaves). No redirect links needed.
  const inline=b.inline===true;
  // Pre-fill PayPal's card form with what the customer already typed on our site, so they only add the card itself.
  const nm=booking.name.trim().split(/\s+/),ph=booking.phone.replace(/\D/g,"").slice(-10);
  const payer={email_address:booking.email,name:{given_name:cut(nm[0],140),surname:cut(nm.slice(1).join(" ")||nm[0],140)}};
  if(ph.length===10)payer.phone={phone_type:"MOBILE",phone_number:{national_number:ph}};
  const am=booking.address.match(/^\s*(.+?),\s*([^,]+?),\s*([A-Za-z]{2})\s*,?\s*(\d{5})(?:-\d{4})?\s*(?:,\s*(?:USA?|United States))?\s*$/i);
  if(am)payer.address={address_line_1:cut(am[1],300),admin_area_2:cut(am[2],120),admin_area_1:am[3].toUpperCase(),postal_code:am[4],country_code:"US"};
  const order=await paypal("/v2/checkout/orders",{method:"POST",body:JSON.stringify({
   intent:"CAPTURE",
   ...(inline?{payer}:{}),
   ...(inline&&b.src==="card"?{payment_source:{card:{attributes:{verification:{method:"SCA_WHEN_REQUIRED"}}}}}:{}),
   purchase_units:[{description:"Fortune Studio · "+q.label+" · "+label,custom_id:"fortune",amount:{currency_code:"USD",value:booking.amount}}],
   ...(inline?{}:{payment_source:{paypal:{experience_context:{brand_name:"Fortune Studio LLC",user_action:"PAY_NOW",return_url:origin+"/?paypal=success",cancel_url:origin+"/?paypal=cancel"}}}})
  })});
  if(inline){await saveBooking(order.id,booking,"pending",null);return res.status(200).json({orderId:order.id});}
  const approve=(order.links||[]).find(x=>x.rel==="payer-action"||x.rel==="approve");
  if(!approve||!approve.href)throw new Error("PayPal did not return an approval link");
  await saveBooking(order.id,booking,"pending",null);
  res.status(200).json({approvalUrl:approve.href});
 }catch(e){console.error("PayPal create order:",e);res.status(400).json({error:"paypal_checkout_failed",detail:String(e.message||e).slice(0,220)});}
};
