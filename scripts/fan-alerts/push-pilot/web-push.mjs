const ec = {namedCurve: 'P-256'};
const encoder = new TextEncoder();

export function toBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
export function fromBase64(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(value)) throw new Error('Invalid base64url.');
  const bytes = Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
  if (toBase64(bytes) !== value) throw new Error('Invalid base64url.');
  return bytes;
}
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((total,p) => total+p.length,0));
  let offset = 0;
  for (const part of parts) { out.set(part,offset); offset += part.length; }
  return out;
}
export function publicBytes(jwk) {
  return concat(new Uint8Array([4]),fromBase64(jwk.x),fromBase64(jwk.y));
}
export async function newSigningKey() {
  const pair = await crypto.subtle.generateKey({name:'ECDSA',...ec},true,['sign','verify']);
  return crypto.subtle.exportKey('jwk',pair.privateKey);
}
async function derive(input, salt, info, length) {
  const material = await crypto.subtle.importKey('raw',input,'HKDF',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},material,length*8));
}
// RFC 8291 single-record aes128gcm content coding with ephemeral ECDH per message.
export async function encryptPush(keys, plain, salt = crypto.getRandomValues(new Uint8Array(16)), pair) {
  if (plain.length > 3993) throw new Error('Push message is too long.');
  pair ??= await crypto.subtle.generateKey({name:'ECDH',...ec},true,['deriveBits']);
  const receiver = fromBase64(keys.p256dh);
  const receiverKey = await crypto.subtle.importKey('raw',receiver,{name:'ECDH',...ec},false,[]);
  const sender = new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
  const shared = await crypto.subtle.deriveBits({name:'ECDH',public:receiverKey},pair.privateKey,256);
  const ikm = await derive(shared,fromBase64(keys.auth),concat(encoder.encode('WebPush: info\0'),receiver,sender),32);
  const [keyBytes,iv] = await Promise.all([
    derive(ikm,salt,encoder.encode('Content-Encoding: aes128gcm\0'),16),
    derive(ikm,salt,encoder.encode('Content-Encoding: nonce\0'),12)
  ]);
  const key = await crypto.subtle.importKey('raw',keyBytes,'AES-GCM',false,['encrypt']);
  const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,concat(plain,new Uint8Array([2])));
  return concat(salt,new Uint8Array([0,0,16,0,65]),sender,new Uint8Array(encrypted));
}
export async function pushRequest(subscription, payload, signingJwk) {
  const audience = new URL(subscription.endpoint).origin;
  const header = toBase64(encoder.encode(JSON.stringify({alg:'ES256',typ:'JWT'})));
  const claims = toBase64(encoder.encode(JSON.stringify({
    aud:audience, exp:Math.floor(Date.now()/1000)+12*3600, sub:'mailto:kingdomcircuit@gmail.com'
  })));
  const encoded = header+'.'+claims;
  const signer = await crypto.subtle.importKey('jwk',signingJwk,{name:'ECDSA',...ec},false,['sign']);
  const signature = await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signer,encoder.encode(encoded));
  const body = await encryptPush(subscription.keys,encoder.encode(JSON.stringify(payload)));
  return {
    method:'POST', redirect:'manual', signal:AbortSignal.timeout(12000), body,
    headers:{Authorization:'vapid t='+encoded+'.'+toBase64(signature)+', k='+toBase64(publicBytes(signingJwk)),
      TTL:'3600',Urgency:'normal','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream'}
  };
}
