// Satoko Fever - オフライン用サービスワーカー
// 画像や曲を差し替えたら VERSION を上げる（古いキャッシュが消えて新しいものに入れ替わる）
const VERSION='snl-2026-11-28i';
const CORE=["./", "./index.html", "./game.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./art/banner_aikudasaimase.webp", "./art/banner_fever.webp", "./art/banner_kizuite.webp", "./art/banner_lovemoney.webp", "./art/banner_myway.webp", "./art/banner_nightdrive.webp", "./art/banner_shuden.webp", "./art/banner_utage.webp", "./art/daily/d01.webp", "./art/daily/d02.webp", "./art/daily/d03.webp", "./art/daily/d04.webp", "./art/daily/d05.webp", "./art/daily/d06.webp", "./art/daily/d07.webp", "./art/daily/d08.webp", "./art/daily/d09.webp", "./art/daily/d10.webp", "./art/dance_saikyo.webp", "./art/dance_utage.webp", "./art/home.webp", "./art/jacket_aikudasaimase.webp", "./art/jacket_fever.webp", "./art/jacket_kizuite.webp", "./art/jacket_kyun.webp", "./art/jacket_lovemoney.webp", "./art/jacket_myway.webp", "./art/jacket_nightdrive.webp", "./art/jacket_saikyo.webp", "./art/jacket_secret4.webp", "./art/jacket_shuden.webp", "./art/jacket_sokures.webp", "./art/jacket_sukisuki.webp", "./art/jacket_utage.webp", "./art/select.webp", "./art/settings.webp", "./art/story/aikudasaimase.webp", "./art/story/kizuite.webp", "./art/story/kyun.webp", "./art/story/nightdrive.webp", "./art/story/saikyo.webp", "./art/story/secret4.webp", "./art/story/shuden.webp", "./art/story/sokures.webp", "./art/story/sukisuki.webp", "./art/story/utage.webp", "./art/ui/btn_cyan.webp", "./art/ui/btn_gold.webp", "./art/ui/btn_pink.webp", "./art/ui/btn_round.webp", "./art/ui/btn_start.webp", "./art/ui/diff_plate.webp", "./art/visual_aikudasaimase.webp", "./art/visual_fever.webp", "./art/visual_kizuite.webp", "./art/visual_lovemoney.webp", "./art/visual_myway.webp", "./art/visual_nightdrive.webp", "./art/visual_shuden.webp", "./art/visual_utage.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin||req.headers.has('range'))return;
  // ページ本体は「ネット優先」：更新がすぐ届く。圏外ならキャッシュで起動
  if(req.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/game.html')||url.pathname.endsWith('/')){
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));return r;}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));return;}
  // 画像・曲は「キャッシュ優先」：一度読んだら圏外でも遊べる
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp));}return r;})));
});
