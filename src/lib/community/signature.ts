export async function verifyMinecraftSignature(secret:string,timestamp:string|null,signature:string|null,body:string,now=Date.now()) {
 if(!timestamp||!signature||!/^\d{10}$/.test(timestamp)||!/^sha256=[a-f0-9]{64}$/.test(signature)||Math.abs(now-Number(timestamp)*1000)>300000)return false;
 const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(signature.slice(7).match(/.{2}/g)??[],v=>parseInt(v,16));return crypto.subtle.verify('HMAC',key,bytes,enc.encode(`${timestamp}.${body}`));
}
