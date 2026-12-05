// เพิ่มเลขเวอร์ชันทุกครั้งที่แก้ไขไฟล์เนื้อหา เพื่อบังคับให้ผู้ใช้ได้แคชชุดใหม่
const CACHE_NAME = 'sarup-tuabot-v59';

const PRECACHE_URLS = [
  './',
  './index.html',
  './รวมกฎหมายแรงงาน_dashboard.html',
  './สรุปตัวบท_ขาอาญา_dashboard.html',
  './สรุปตัวบท_ขาแพ่ง_dashboard.html',
  './ตัวบท_ขาวิอาญา_dashboard.html',
  './ตัวบท_ขาวิแพ่ง_dashboard.html',
  './ประมวลกฎหมายอาญา_dashboard.html',
  './ประมวลกฎหมายแพ่งและพาณิชย์_dashboard.html',
  './ประมวลกฎหมายวิธีพิจารณาความแพ่ง_dashboard.html',
  './ประมวลกฎหมายวิธีพิจารณาความอาญา_dashboard.html',
  './พระธรรมนูญศาลยุติธรรม_dashboard.html',
  './พรบ_จัดตั้งศาลเยาวชนและครอบครัว_dashboard.html',
  './ประมวลรัษฎากร_dashboard.html',
  './พระราชบัญญัติล้มละลาย_dashboard.html',
  './มรรยาททนายความ_dashboard.html',
  './รวมบทบรรณาธิการเนติบัณฑิต.html',
  './รวมกฎหมายทรัพย์สินทางปัญญา_dashboard.html',
  './รวมกฎหมายทรัพย์สินทางปัญญาและการค้าระหว่างประเทศ/รวมกฎหมายทรัพย์สินทางปัญญา_dashboard.html',
  './รวมกฎหมายทรัพย์สินทางปัญญาและการค้าระหว่างประเทศ/พรบ_การรับขนของทางทะเล_dashboard.html',
  './รวมกฎหมายรัฐธรรม และพระราชบัญญัติประกอบรัฐธรรมนูญ/รัฐธรรมนูญ_2560_dashboard.html',
  './รวมกฎหมายปกครอง/index.html',
  './รวมกฎหมายปกครอง/พรบ_ความรับผิดทางละเมิด.html',
  './รวมกฎหมายปกครอง/ระเบียบความรับผิดทางละเมิด.html',
  './รวมกฎหมายปกครอง/พรบ_วิธีปฏิบัติราชการทางปกครอง.html',
  './รวมกฎหมายปกครอง/administrative_procedure_act.html',
  './รวมกฎหมายปกครอง/พรบ_จัดตั้งศาลปกครอง.html',
  './รวมกฎหมายปกครอง/act_on_establishment_of_administrative_courts.html',
  './รวมกฎหมายปกครอง/ระเบียบวิธีพิจารณาคดีปกครอง.html',
  './บทบรรณาธิการ_ขาอาญา_สมัย76_dashboard.html',
  './บทบรรณาธิการ_ขาอาญา_สมัย77_dashboard.html',
  './บทบรรณาธิการ_ขาแพ่ง_สมัย76_dashboard.html',
  './บทบรรณาธิการ_ขาแพ่ง_สมัย77_dashboard.html',
  './ย่อมาตรา_flashcard_dashboard.html',
  './ย่อมาตรา/flashcards_data.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon.svg',
  './maatra_star.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// สำหรับ Navigation / HTML: Network-first เพื่อให้อัปเดตข้อมูลล่าสุดเสมอเมื่อมีเน็ต
// สำหรับ Static assets: Stale-while-revalidate / Cache-first เพื่อความเร็วและออฟไลน์
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  const isHtml = req.mode === 'navigate' || (req.headers.get('accept') && req.headers.get('accept').includes('text/html'));

  if (isHtml) {
    event.respondWith(
      fetch(new Request(req, { cache: 'reload' }))
        .then((res) => {
          if (res && res.ok) {
            const resClone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const resClone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
