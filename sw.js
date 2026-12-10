// Satoko Fever - オフライン用サービスワーカー
// 画像や曲を差し替えたら VERSION を上げる（古いキャッシュが消えて新しいものに入れ替わる）
const VERSION='snl-2026-12-10a';
const CORE=["./", "./index.html", "./game.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./art/banner_aikudasaimase.webp", "./art/banner_fever.webp", "./art/banner_kizuite.webp", "./art/banner_lovemoney.webp", "./art/banner_myway.webp", "./art/banner_nightdrive.webp", "./art/banner_shuden.webp", "./art/banner_utage.webp", "./art/daily/d01.webp", "./art/daily/d02.webp", "./art/daily/d03.webp", "./art/daily/d04.webp", "./art/daily/d05.webp", "./art/daily/d06.webp", "./art/daily/d07.webp", "./art/daily/d08.webp", "./art/daily/d09.webp", "./art/daily/d10.webp", "./art/dance_saikyo.webp", "./art/dance_utage.webp", "./art/home.webp", "./art/jacket_aikudasaimase.webp", "./art/jacket_fever.webp", "./art/jacket_kizuite.webp", "./art/jacket_kyun.webp", "./art/jacket_lovemoney.webp", "./art/jacket_myway.webp", "./art/jacket_nightdrive.webp", "./art/jacket_saikyo.webp", "./art/jacket_secret4.webp", "./art/jacket_shuden.webp", "./art/jacket_sokures.webp", "./art/jacket_sukisuki.webp", "./art/jacket_utage.webp", "./art/select.webp", "./art/settings.webp", "./art/story/aikudasaimase.webp", "./art/story/kizuite.webp", "./art/story/kyun.webp", "./art/story/nightdrive.webp", "./art/story/saikyo.webp", "./art/story/secret4.webp", "./art/story/shuden.webp", "./art/story/sokures.webp", "./art/story/sukisuki.webp", "./art/story/utage.webp", "./art/ui/btn_cyan.webp", "./art/ui/btn_gold.webp", "./art/ui/btn_pink.webp", "./art/ui/btn_round.webp", "./art/ui/btn_start.webp", "./art/ui/diff_plate.webp", "./art/visual_aikudasaimase.webp", "./art/visual_fever.webp", "./art/visual_kizuite.webp", "./art/visual_lovemoney.webp", "./art/visual_myway.webp", "./art/visual_nightdrive.webp", "./art/visual_shuden.webp", "./art/visual_utage.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
const ASSET='snl-assets-v1'; // 画像・曲の置き場所（バージョンを上げても消さない）
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!==ASSET&&!k.startsWith('pps-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url),p=url.pathname;
  if(req.method!=='GET'||url.origin!==location.origin||req.headers.has('range'))return;
  if(p.includes('/patapata/'))return; // ぱたぱたさとこは自分のsw.jsが担当
  if(p.endsWith('/version.json'))return; // 更新チェックは常にネット
  // ページ本体は「保存版ですぐ起動」。更新は version.json で確認して「更新して再起動」で取り直す
  if(req.mode==='navigate'||p.endsWith('/')||p.endsWith('/index.html')||p.endsWith('/game.html')){
    const key=url.origin+p;
    const net=()=>fetch(key,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(VERSION).then(c=>c.put(key,cp)));}return r;});
    if(url.searchParams.has('fresh')){e.respondWith(net());return;}
    e.respondWith(caches.open(VERSION).then(c=>c.match(key)).then(hit=>hit||net().catch(()=>caches.match('./index.html'))));return;}
  // 画像・曲は「キャッシュ優先」：一度読んだら圏外でも遊べる
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(ASSET).then(c=>c.put(req,cp));}return r;})));
});
