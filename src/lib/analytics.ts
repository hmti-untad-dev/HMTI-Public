/**
 * Penghitung pengunjung (Umami Cloud, tanpa cookie). ID situs bukan rahasia: memang terlihat di HTML setiap halaman.
 * Kosong = penghitung mati.
 */
export const UMAMI_WEBSITE_ID = 'd7c24452-a108-4bb3-af8a-8de70e64a78f'

export const UMAMI_SCRIPT = 'https://cloud.umami.is/script.js'

/** Hanya dihitung di domain resmi, jadi localhost dan pratinjau tidak ikut tercatat. */
export const UMAMI_DOMAINS = 'hmti-untad.com,www.hmti-untad.com'

/** Bagian situs yang boleh tercatat alamatnya. Harus sama dengan folder di src/app/(site), dijaga analytics.test.ts. */
export const PUBLIC_SECTIONS = ['aspirasi', 'berita', 'galeri', 'kegiatan', 'kepengurusan', 'kontak', 'layanan', 'pengurus-lama', 'riset', 'tentang']

/**
 * Saringan sebelum data dikirim (data-before-send). Alamat di luar daftar publik, misalnya alamat rahasia admin yang salah
 * ketik lalu berakhir di 404, disamarkan jadi /tidak-ditemukan. Parameter URL dibuang kecuali utm_* (penanda sumber tautan).
 * Ditulis sebagai teks karena dijalankan langsung di browser sebelum skrip Umami.
 */
export const visitFilterScript = `(function(){var S=${JSON.stringify(PUBLIC_SECTIONS)};var H='/tidak-ditemukan';
function own(u){var s=u.pathname.split('/')[1];return !s||S.indexOf(s)>-1}
function clean(v){if(!v)return v;try{var u=new URL(v,location.origin);u.hash='';if(u.origin!==location.origin){u.search='';return u.toString()}
if(!own(u)){u.pathname=H;u.search=''}else{var q=new URLSearchParams();u.searchParams.forEach(function(x,k){if(k.indexOf('utm_')===0)q.set(k,x)});u.search=q.toString()}
return v.charAt(0)==='/'?u.pathname+u.search:u.toString()}catch(e){return ''}}
window.hmtiVisitFilter=function(t,p){var u=clean(p.url);var hidden=!u||u.indexOf(H)>-1;return Object.assign({},p,{url:u||H,referrer:clean(p.referrer),title:hidden?'':p.title})}})()`
