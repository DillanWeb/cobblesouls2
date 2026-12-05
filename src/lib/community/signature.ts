export async function verifyMinecraftSignature(secret:string,timestamp:string|null,signature:string|null,body:string,now=Date.now()) {
 if(!timestamp||!signature||!/^\d{10}$/.test(timestamp)||!/^sha256=[a-f0-9]{64}$/.test(signature)||Math.abs(now-Number(timestamp)*1000)>300000)return false;
 const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(signature.slice(7).match(/.{2}/g)??[],v=>parseInt(v,16));return crypto.subtle.verify('HMAC',key,bytes,enc.encode(`${timestamp}.${body}`));
}

// Rotation overlap is explicitly time-bounded; never accept a retired key indefinitely.
export async function verifyRotatingMinecraftSignature(current: string, previous: string | undefined, previousUntil: string | undefined, timestamp: string | null, signature: string | null, body: string, now = Date.now()) {
 if (await verifyMinecraftSignature(current, timestamp, signature, body, now)) return true;
 const until = Date.parse(previousUntil ?? '');
 if (!previous || !Number.isFinite(until) || now >= until) return false;
 return verifyMinecraftSignature(previous, timestamp, signature, body, now);
}
