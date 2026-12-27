'use strict';
(() => {
const main = document.getElementById('main');
const n = (v) => (v == null ? '–' : Number(v).toLocaleString('id-ID'));
const tgl = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const h = (t, a, ...c) => { const e = document.createElement(t); for (const k in a || {}) { const v = a[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...c.flat(9).filter((x) => x != null && x !== false)); return e; };
const KER = ['Tidak ada kerusakan', 'Rusak ringan', 'Rusak sedang', 'Rusak berat']; const WK = ['--d0', '--d1', '--d2', '--d3'];
const KBM = ['Tatap muka', 'Tatap muka terbatas', 'Kelas darurat', 'Menumpang', 'Jarak jauh', 'Diliburkan']; const AKS = ['Dapat diakses', 'Akses terbatas', 'Jalan terputus'];
const D = {}; const F = { kejadian: { q: '', th: '', jns: '', pv: '', kel: '' }, sekolah: { q: '', kej: '', kab: '', ker: '', hal: 0 }, peta: { kej: '' } };
const thn = (k) => (k.tanggal || '').slice(0, 4);
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const muat = () => (D.p = D.p || Promise.all([get('data/sekolah.json'), get('geo/wilayah.topo.json')]).then(([s, w]) => {
  const K = s.kolom; D.sek = s.baris.map((r) => { const o = {}; K.forEach((k, i) => (o[k] = r[i])); o.kejadian = s.kejadian[o.kejadian]; return o; });
  D.kabG = topojson.feature(w, w.objects.kab); D.provG = topojson.feature(w, w.objects.prov); D.kab = {}; D.prov = {};
  D.kabG.features.forEach((f) => (D.kab[f.properties.kab] = f.properties)); D.provG.features.forEach((f) => (D.prov[f.properties.prov] = f.properties.nama));
  D.perKej = {}; D.sek.forEach((x) => (D.perKej[x.kejadian] = (D.perKej[x.kejadian] || 0) + 1));
}).catch((e) => { D.p = null; throw e; }));
const kabN = (c) => { const k = D.kab[c]; if (!k) return ''; return (/^kota /i.test(k.nama) ? k.nama : 'Kab. ' + k.nama); };
const provN = (c) => (D.kab[c] ? D.prov[D.kab[c].prov] : '') || '';
const pill = (s) => h('span', { class: 'pill ' + s }, s);
const waktu = (k) => k.waktu || tgl(k.tanggal) || 'tanggal belum dicatat';
const pilih = (l, v, opts, cb) => { const s = h('select', { onchange: (e) => cb(e.target.value) }, opts.map(([a, b]) => h('option', { value: a, selected: a === v }, b))); return h('label', {}, l, s); };
const cari = (l, ph, v, cb) => { let t; const i = h('input', { type: 'search', placeholder: ph, value: v, oninput: () => { clearTimeout(t); t = setTimeout(() => cb(i.value), 200); } }); return h('label', {}, l, i); };
const cocok = (t, q) => { const x = t.toLowerCase(); return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => x.includes(w)); };
const provs = (k) => k.provinsi.split(';').map((x) => x.trim()).filter(Boolean);
const hitung = (L, f) => { const o = {}; L.forEach((x) => [].concat(f(x)).forEach((y) => { if (y) o[y] = (o[y] || 0) + 1; })); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const bars = (R, ke) => { const m = Math.max(1, ...R.map((r) => r[1])); return h('div', { class: 'bars' }, R.map(([l, v]) => h(ke ? 'a' : 'div', { class: 'bar', href: ke ? '#kejadian' : null, onclick: ke ? () => ke(l) : null, title: l + ': ' + n(v) }, h('span', {}, l), h('span', { class: 't' }, h('i', { style: 'width:' + (v / m) * 100 + '%' })), h('b', {}, n(v))))); };
const tabel = (H, R, kaki, kartu) => h('div', { class: 'tw' + (kartu ? ' kt' : '') }, h('table', {}, h('thead', {}, h('tr', {}, H.map((x) => h('th', { class: x[1] || null, scope: 'col' }, x[0])))), h('tbody', {}, R.map((r) => h('tr', {}, r.map((c, i) => h('td', { class: [H[i][1], c == null || c === '' ? 'x' : ''].filter(Boolean).join(' ') || null, 'data-l': kartu && i ? H[i][0] : null }, c == null || c === '' ? '–' : c))))), kaki ? h('tfoot', {}, h('tr', {}, kaki.map((c, i) => h('td', { class: H[i][1] || null }, c)))) : null));

function kartu(k) {
  return h('a', { class: 'kj', href: '#k-' + k.id }, h('div', { class: 'baris' }, h('strong', {}, k.nama), pill(k.status)), h('div', { class: 'note' }, [waktu(k), (k.prov_t || provs(k).join(', '))].join(' · ')),
    k.satpen ? h('div', { class: 'angka' }, n(k.satpen), ' ', h('small', {}, 'satuan pendidikan ' + (k.label || 'terdampak'))) : null, h('p', {}, k.uraian), h('div', { class: 'note' }, 'Data per ' + tgl(k.data_per)));
}
function vBeranda() {
  const U = D.kej.filter((k) => k.kel === 'utama'); const T = D.kej.filter((k) => k.kel === 'konfirmasi').sort((a, b) => b.tanggal.localeCompare(a.tanggal)); const R = D.kej.filter((k) => k.kel === 'rekap');
  const pv = new Set(T.flatMap(provs)); const ke = (f) => (l) => { F.kejadian = { q: '', th: '', jns: '', pv: '', kel: 'konfirmasi', [f]: l }; };
  return [h('section', {}, h('div', {}, h('h1', {}, 'Pendidikan di wilayah terdampak bencana'), h('p', { class: 'lede' }, 'Pemantauan kejadian bencana yang berdampak pada satuan pendidikan di Indonesia: apa yang terjadi, sekolah mana yang terdampak, dan bagaimana pembelajaran berjalan.')),
    h('div', { class: 'tiles' }, [['Kejadian utama', n(U.length), 'dengan pemantauan khusus'], ['Kejadian lain 2026', n(T.length), 'terkonfirmasi, di ' + n(pv.size) + ' provinsi'], ['Rekap 2018–2026', n(R.length), 'kelompok kejadian per provinsi'], ['Sekolah dalam daftar', n(D.jml), 'di luar data Sumatra']].map(([a, b, c]) => h('div', { class: 'tile' }, h('span', {}, a), h('b', {}, b), h('small', {}, c))))),
    h('section', {}, h('h2', {}, 'Kejadian utama'), h('div', { class: 'utama' }, U.map(kartu)), h('p', { class: 'note' }, 'Jumlah antarkejadian tidak dijumlahkan karena satu sekolah dapat terdampak lebih dari satu kejadian dan definisi terdampak berbeda pada bencana asap.')),
    h('section', {}, h('h2', {}, 'Kejadian terkonfirmasi 2026'), h('div', { class: 'dua' }, h('div', { class: 'panel' }, h('h3', {}, 'Jumlah kejadian menurut jenis bencana'), bars(hitung(T, (k) => k.jenis), ke('jns'))), h('div', { class: 'panel' }, h('h3', {}, 'Jumlah kejadian menurut provinsi, 8 terbanyak'), bars(hitung(T, provs).slice(0, 8), ke('pv')))), h('p', { class: 'note' }, 'Pencatatan kejadian ini menguat sejak November 2026, sehingga jumlahnya tidak menggambarkan seluruh kejadian sepanjang tahun. Pilih batang untuk melihat daftarnya.')),
    h('section', {}, h('h2', {}, 'Kejadian terbaru'), tKej(T.slice(0, 10)), h('div', {}, h('a', { class: 'btn', href: '#kejadian' }, 'Lihat semua kejadian')))];
}
const tKej = (L) => tabel([['Kejadian'], ['Waktu'], ['Provinsi'], ['Satuan pendidikan', 'n'], ['Status']], L.map((k) => [h('a', { href: '#k-' + k.id }, k.nama), waktu(k), (k.prov_t || provs(k).join(', ')), k.satpen ? n(k.satpen) : 'belum dirinci', pill(k.status)]), null, true);
function vKejadian() {
  const f = F.kejadian; const wadah = h('div', { style: 'display:flex;flex-direction:column;gap:12px' }); let maks = 25;
  const G = [['', 'Semua kelompok'], ['utama', 'Kejadian utama'], ['konfirmasi', 'Terkonfirmasi 2026'], ['rekap', 'Rekap per provinsi']];
  const isi = () => { const L = D.kej.filter((k) => (!f.kel || k.kel === f.kel) && (!f.jns || k.jenis === f.jns) && (!f.pv || provs(k).includes(f.pv)) && (!f.th || thn(k) === f.th) && (!f.q || cocok(k.nama + ' ' + k.provinsi + ' ' + k.wilayah, f.q))).sort((a, b) => (a.kel === 'utama' ? 0 : 1) - (b.kel === 'utama' ? 0 : 1) || b.tanggal.localeCompare(a.tanggal));
    wadah.replaceChildren(h('p', { class: 'note', role: 'status' }, n(L.length) + ' kejadian'), L.length ? tKej(L.slice(0, maks)) : h('div', { class: 'kosong' }, 'Tidak ada kejadian yang cocok. Ubah saringan atau kata kunci.'), L.length > maks ? h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => { maks += 25; isi(); } }, 'Tampilkan ' + n(Math.min(25, L.length - maks)) + ' lagi')) : ''); };
  const s = (k) => (v) => { f[k] = v; maks = 25; isi(); }; const urut = (g) => [...new Set(D.kej.flatMap(g))].filter(Boolean).sort();
  isi();
  return [h('section', {}, h('div', {}, h('h1', {}, 'Kejadian bencana'), h('p', { class: 'lede' }, 'Status menunjukkan pencatatan di posko, bukan penetapan status darurat oleh pemerintah daerah.')),
    h('div', { class: 'saring', style: 'grid-template-columns:repeat(auto-fit,minmax(150px,1fr))' }, cari('Cari', 'Nama kejadian atau wilayah', f.q, s('q')), pilih('Kelompok', f.kel, G, s('kel')), pilih('Jenis bencana', f.jns, [['', 'Semua jenis'], ...urut((k) => k.jenis).map((x) => [x, x])], s('jns')), pilih('Provinsi', f.pv, [['', 'Semua provinsi'], ...urut(provs).map((x) => [x, x])], s('pv')), pilih('Tahun', f.th, [['', 'Semua tahun'], ...urut(thn).reverse().map((x) => [x, x])], s('th'))), wadah)];
}
function vSatu(id) {
  const k = D.kej.find((x) => x.id === id); if (!k) return [h('div', { class: 'kosong' }, 'Kejadian tidak ditemukan. ', h('a', { href: '#kejadian' }, 'Lihat semua kejadian'))];
  const nS = D.perKej ? D.perKej[id] || 0 : 0; const T = [];
  if (k.satpen) T.push(['Satuan pendidikan', n(k.satpen), k.label || 'terdampak']); if (k.siswa) T.push(['Peserta didik', n(k.siswa), 'di satuan pendidikan terdampak']);
  if (k.rk_rusak) T.push(['Ruang kelas rusak', n(k.rk_rusak), 'dari ' + n(k.rk_total) + ' ruang, ringan sampai dengan rusak total']); if (k.kbm) T.push(['Belajar di kelas darurat', n(k.kbm.darurat), 'dari ' + n(k.lapor) + ' yang melapor']);
  const jm = (f) => k.kab.reduce((a, x) => a + (x[f] || 0), 0);
  return [h('section', {}, h('div', {}, h('a', { href: '#kejadian' }, 'Semua kejadian'), h('h1', { style: 'margin-top:8px' }, k.nama), h('p', { class: 'lede' }, [k.jenis, waktu(k), k.wilayah && k.wilayah !== k.provinsi ? k.wilayah : (k.prov_t || provs(k).join(', '))].filter(Boolean).join(' · ')), h('div', { style: 'margin-top:8px' }, pill(k.status))),
    k.uraian ? h('p', { style: 'max-width:72ch' }, k.uraian) : null, T.length ? h('div', { class: 'tiles' }, T.map(([a, b, c]) => h('div', { class: 'tile' }, h('span', {}, a), h('b', {}, b), h('small', {}, c)))) : h('p', { class: 'note' }, k.kel === 'utama' ? '' : 'Jumlah satuan pendidikan terdampak belum dirinci.'),
    k.tautan ? h('div', {}, h('a', { class: 'btn', href: k.tautan }, k.tautan_t)) : null,
    nS ? h('div', { class: 'aksi' }, h('a', { class: 'btn', href: '#sekolah', onclick: () => { F.sekolah = { q: '', kej: id, kab: '', ker: '', hal: 0 }; } }, 'Daftar ' + n(nS) + ' sekolah'), h('a', { class: 'btn', href: '#peta', onclick: () => { F.peta.kej = id; } }, 'Lihat di peta')) : null,
    h('p', { class: 'note' }, 'Sumber: ' + k.sumber + (k.data_per && !k.sumber.includes(tgl(k.data_per)) ? '. Data per ' + tgl(k.data_per) : '') + '.')),
    k.kab ? h('section', {}, h('h2', {}, 'Rincian per kabupaten'), tabel([['Kabupaten'], ['Satuan pendidikan', 'n'], ['Rusak berat', 'n'], ['Ruang kelas rusak', 'n'], ['Kelas darurat', 'n'], ['Tatap muka', 'n']], k.kab.map((x) => [h('b', {}, x.kab), n(x.satpen), n(x.rusak_berat), n(x.rk_rusak), n(x.darurat), n(x.ptm)]), ['Jumlah', ...['satpen', 'rusak_berat', 'rk_rusak', 'darurat', 'ptm'].map((f) => n(jm(f)))])) : null,
    k.jenjang ? h('section', {}, h('h2', {}, 'Satuan pendidikan per jenjang'), h('div', { class: 'panel' }, bars(Object.entries(k.jenjang).sort((a, b) => b[1] - a[1])))) : null,
    k.penanganan ? h('section', {}, h('h2', {}, 'Penanganan yang tercatat'), tabel([['Kegiatan'], ['Pelaksana'], ['Cakupan']], k.penanganan.map((r) => [h('b', {}, r[0]), r[1], r[2]]), null, true), h('p', { class: 'note' }, k.penanganan_ket)) : null,
    k.kebutuhan ? h('section', {}, h('h2', {}, 'Kebutuhan yang dilaporkan'), tabel([['Jenis'], ['Jumlah', 'n']], k.kebutuhan.map((r) => [r[0], n(r[1]) + ' ' + r[2]])), h('p', { class: 'note' }, k.kebutuhan_ket)) : null].filter(Boolean);
}
const punya = () => D.kej.filter((k) => D.perKej[k.id]).sort((a, b) => (a.kel === 'utama' ? 0 : 1) - (b.kel === 'utama' ? 0 : 1) || b.tanggal.localeCompare(a.tanggal)).map((k) => [k.id, k.nama]);
const kejN = (id) => (D.kej.find((k) => k.id === id) || {}).nama;
function vSekolah() {
  const f = F.sekolah; const wadah = h('div', { style: 'display:flex;flex-direction:column;gap:12px' }); const UK = 25;
  const kabs = () => [...new Set(D.sek.filter((s) => !f.kej || s.kejadian === f.kej).map((s) => s.kab))].map((c) => [c, kabN(c)]).filter((x) => x[1]).sort((a, b) => a[1].localeCompare(b[1]));
  const saringan = h('div', { class: 'saring' });
  const susun = () => saringan.replaceChildren(cari('Cari sekolah', 'Nama atau NPSN', f.q, (v) => { f.q = v; f.hal = 0; isi(); }), pilih('Kejadian', f.kej, [['', 'Semua kejadian'], ...punya()], (v) => { f.kej = v; f.kab = ''; f.hal = 0; susun(); isi(); }), pilih('Kabupaten/kota', f.kab, [['', 'Semua kab/kota'], ...kabs()], (v) => { f.kab = v; f.hal = 0; isi(); }), pilih('Kerusakan', f.ker, [['', 'Semua tingkat'], ...KER.map((x, i) => [String(i), x]), ['-', 'Belum diisi']], (v) => { f.ker = v; f.hal = 0; isi(); }));
  const pilihL = () => D.sek.filter((s) => (!f.kej || s.kejadian === f.kej) && (!f.kab || s.kab === f.kab) && (f.ker === '' || (f.ker === '-' ? s.kerusakan == null : String(s.kerusakan) === f.ker)) && (!f.q || cocok(s.nama + ' ' + s.npsn, f.q)));
  const isi = () => { const L = pilihL(); const mx = Math.max(0, Math.ceil(L.length / UK) - 1); f.hal = Math.min(f.hal, mx);
    wadah.replaceChildren(h('div', { class: 'aksi', style: 'justify-content:space-between' }, h('p', { class: 'note', role: 'status' }, n(L.length) + ' catatan sekolah'), h('button', { class: 'btn', type: 'button', disabled: !L.length, onclick: () => unduh(L) }, 'Unduh CSV')),
      L.length ? tabel([['Sekolah'], ['Wilayah'], ['Kejadian'], ['Tingkat kerusakan'], ['Pembelajaran'], ['Akses']], L.slice(f.hal * UK, f.hal * UK + UK).map((s) => [h('div', {}, h('b', {}, s.nama), h('small', { class: 'note', style: 'display:block' }, [s.npsn && 'NPSN ' + s.npsn, s.jenjang, s.siswa != null && n(s.siswa) + ' siswa'].filter(Boolean).join(' · '))), [s.kec && 'Kec. ' + s.kec, kabN(s.kab), provN(s.kab)].filter(Boolean).join(', '), h('a', { href: '#k-' + s.kejadian }, kejN(s.kejadian)), s.kerusakan == null ? 'Belum diisi' : KER[s.kerusakan], s.kbm == null ? null : KBM[s.kbm], s.akses == null ? null : AKS[s.akses]]), null, true) : h('div', { class: 'kosong' }, 'Tidak ada sekolah yang cocok. Periksa ejaan atau longgarkan saringan.'),
      mx ? h('div', { class: 'aksi' }, h('button', { class: 'btn', type: 'button', disabled: !f.hal, onclick: () => { f.hal--; isi(); saringan.scrollIntoView(); } }, 'Sebelumnya'), h('span', { class: 'note' }, 'Halaman ' + n(f.hal + 1) + ' dari ' + n(mx + 1)), h('button', { class: 'btn', type: 'button', disabled: f.hal === mx, onclick: () => { f.hal++; isi(); saringan.scrollIntoView(); } }, 'Berikutnya')) : ''); };
  susun(); isi();
  return [h('section', {}, h('div', {}, h('h1', {}, 'Sekolah terdampak'), h('p', { class: 'lede' }, 'Satu sekolah dapat muncul lebih dari sekali bila terdampak pada kejadian berbeda. Data sekolah di Aceh, Sumatera Utara, dan Sumatera Barat tersedia di ', h('a', { href: 'https://jamjammuzaki-sys.github.io/Penanganan-Sekolah-terdampak-Bencana-Hidrometereologi-Sumatra/' }, 'dashboard Sumatra'), '.')), saringan, wadah, h('p', { class: 'note' }, 'Pembelajaran dan akses hanya tersedia untuk gempa Flores, per 8 Desember 2026. Tingkat kerusakan mengikuti isian pada saat pendataan dan belum tentu menggambarkan kondisi sekarang.'))];
}
function unduh(L) {
  const q = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t]/.test(s) && typeof v === 'string') s = "'" + s; return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const R = [['kejadian', 'npsn', 'nama', 'jenjang', 'provinsi', 'kab_kota', 'kecamatan', 'siswa', 'tingkat_kerusakan', 'pembelajaran', 'akses'], ...L.map((s) => [kejN(s.kejadian), s.npsn, s.nama, s.jenjang, provN(s.kab), kabN(s.kab), s.kec, s.siswa, s.kerusakan == null ? '' : KER[s.kerusakan], s.kbm == null ? '' : KBM[s.kbm], s.akses == null ? '' : AKS[s.akses]])];
  const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + R.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' })), download: 'posko_beta_sekolah_per_' + D.per + '.csv' }); document.body.append(a); a.click(); a.remove();
}
let peta;
function vPeta() {
  const el = h('div', { id: 'peta', role: 'region', 'aria-label': 'Peta sebaran sekolah terdampak' }); const ket = h('p', { class: 'note', role: 'status' }); let lap;
  const gambar = (pas) => { const f = F.peta.kej; const L = D.sek.filter((s) => (!f || s.kejadian === f)); const P = L.filter((s) => s.lat != null); if (lap) lap.remove(); lap = L_.layerGroup().addTo(peta); const rd = L_.canvas({ pane: 'titik', padding: .3, tolerance: 6 }); const jari = () => (peta.getZoom() < 6 ? 2.5 : peta.getZoom() < 8 ? 4 : 6); const T = [];
    [...P].sort((a, b) => (a.kerusakan ?? -1) - (b.kerusakan ?? -1)).forEach((s) => { const kos = s.kerusakan == null; const m = L_.circleMarker([s.lat, s.lng], { renderer: rd, pane: 'titik', radius: jari(), weight: kos ? 1.5 : .8, color: css(kos ? '--ink-3' : '--panel'), fillColor: css(kos ? '--panel' : WK[s.kerusakan]), fillOpacity: 1 }); T.push(m); m.bindPopup(() => h('div', {}, h('b', {}, s.nama), h('div', {}, [s.npsn && 'NPSN ' + s.npsn, s.jenjang].filter(Boolean).join(' · ')), h('div', {}, kabN(s.kab)), h('div', {}, s.kerusakan == null ? 'Tingkat kerusakan belum diisi' : KER[s.kerusakan]), s.kbm == null ? null : h('div', {}, 'Pembelajaran: ' + KBM[s.kbm]), h('a', { href: '#k-' + s.kejadian }, kejN(s.kejadian)))).addTo(lap); });
    peta.off('zoomend').on('zoomend', () => T.forEach((m) => m.setRadius(jari()))); ket.textContent = n(P.length) + ' sekolah ditampilkan' + (L.length > P.length ? '; ' + n(L.length - P.length) + ' lainnya tanpa koordinat yang dapat dipakai.' : '.');
    if (pas) { if (f && P.length) peta.fitBounds(P.map((s) => [s.lat, s.lng]), { padding: [24, 24], maxZoom: 11 }); else peta.fitBounds([[-11, 95], [6, 141]]); } };
  const L_ = window.L;
  setTimeout(() => { if (peta) peta.remove(); peta = L_.map(el, { zoomSnap: .25, minZoom: 3, maxZoom: 14, zoomControl: true }); peta.createPane('titik').style.zIndex = 450; peta.attributionControl.setPrefix('').addAttribution('Batas wilayah: BNPB, Kemendagri 2023');
    L_.geoJSON(D.kabG, { interactive: false, style: { color: css('--line'), weight: .6, fillColor: css('--land'), fillOpacity: 1 } }).addTo(peta); L_.geoJSON(D.provG, { interactive: false, style: { color: css('--mute'), weight: 1.1, fill: false } }).addTo(peta); gambar(true); }, 0);
  return [h('section', {}, h('div', {}, h('h1', {}, 'Peta sekolah terdampak'), h('p', { class: 'lede' }, 'Ketuk titik untuk melihat nama sekolah dan kondisinya. Sekolah di Aceh, Sumatera Utara, dan Sumatera Barat pada banjir 2025 ada di ', h('a', { href: 'https://jamjammuzaki-sys.github.io/Penanganan-Sekolah-terdampak-Bencana-Hidrometereologi-Sumatra/' }, 'dashboard Sumatra'), '.')),
    h('div', { style: 'max-width:420px' }, pilih('Kejadian', F.peta.kej, [['', 'Semua kejadian'], ...punya()], (v) => { F.peta.kej = v; gambar(true); })),
    h('div', { class: 'leg' }, [...KER.map((x, i) => [x, WK[i]]), ['Belum diisi', '']].map(([t, w]) => h('span', {}, h('i', w ? { style: 'background:var(' + w + ')' } : { class: 'o' }), t))), el, ket, h('p', { class: 'note' }, 'Daftar yang sama tersedia sebagai tabel di menu ', h('a', { href: '#sekolah' }, 'Sekolah'), '. Batas wilayah pada peta disederhanakan.'))];
}
function vTentang() {
  const S = (t, ...c) => h('section', {}, h('h2', {}, t), ...c); const L = (...x) => h('ul', { style: 'max-width:76ch' }, x.map((y) => h('li', {}, y)));
  return [h('section', {}, h('h1', {}, 'Tentang data'), h('p', { class: 'lede' }, 'Posko Pendidikan Darurat membantu memastikan satuan pendidikan terdampak bencana terdata, terpantau, dan ditindaklanjuti. Halaman ini adalah edisi publik yang hanya dapat dibaca.')),
    S('Status Beta', L('Data adalah cuplikan per ' + tgl(D.per) + ' dan tidak berubah otomatis saat posko diperbarui.', 'Angka dapat dikoreksi setelah verifikasi. Untuk kutipan resmi, gunakan publikasi Kemendikdasmen.', 'Halaman ini bukan layanan pelaporan. Satuan pendidikan tetap melapor melalui dinas pendidikan atau instansi pembinanya.')),
    S('Sumber', L('Gempa Flores: pendataan Seknas SPAB bersama satuan pendidikan dan dinas pendidikan, 8 Desember 2026.', 'Banjir dan longsor Sumatra: dashboard Sumatra, 16 Desember 2026.', 'Kejadian terkonfirmasi 2026: pemberitaan media yang telah dikonfirmasi Seknas SPAB atau unit pelaksana teknis.', 'Rekap 2018–2026: Rekap Kejadian Bencana Seknas SPAB, dikelompokkan menurut tahun, jenis bencana, dan provinsi. Satu kelompok dapat memuat beberapa peristiwa, dan sebagian dapat beririsan dengan kejadian terkonfirmasi 2026.', 'Batas wilayah: Geoportal BNPB, disederhanakan.')),
    S('Yang tidak ditampilkan', L('Data korban, identitas perorangan, dan kontak sekolah.', 'Nilai bantuan dan anggaran.', 'Laporan yang belum terverifikasi dan temuan media yang belum dikonfirmasi.', 'Kejadian konflik sosial, demi keamanan warga sekolah.')),
    S('Arti status', L('Dipantau: kejadian masih dicatat dan ditindaklanjuti.', 'Pemulihan: pembelajaran dan sarana dalam proses pemulihan.', 'Selesai: penanganan pada posko telah ditutup.'), h('p', { class: 'note' }, 'Status posko bukan penetapan status darurat bencana, yang menjadi kewenangan pemerintah daerah dan pemerintah pusat.')),
    S('Peringatan dini', h('p', { style: 'max-width:76ch' }, 'Halaman ini tidak memuat peringatan dini. Gunakan sumber resmi: ', h('a', { href: 'https://www.bmkg.go.id/cuaca/peringatan-dini-cuaca' }, 'cuaca BMKG'), ', ', h('a', { href: 'https://www.bmkg.go.id/gempabumi' }, 'gempa BMKG'), ', ', h('a', { href: 'https://magma.esdm.go.id/v1/gunung-api/tingkat-aktivitas' }, 'gunung api MAGMA Indonesia'), ', dan ', h('a', { href: 'https://inarisk.bnpb.go.id/' }, 'InaRISK BNPB'), '.'))];
}
const perlu = (r) => r === 'sekolah' || r === 'peta' || r.startsWith('k-');
async function tampil(gulir) {
  const r = decodeURIComponent((location.hash || '#beranda').slice(1)); const dasar = r.startsWith('k-') ? 'kejadian' : r;
  document.querySelectorAll('#nav a').forEach((a) => { const on = a.getAttribute('href') === '#' + (['kejadian', 'sekolah', 'peta', 'tentang'].includes(dasar) ? dasar : 'beranda'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (peta) { peta.remove(); peta = null; }
  try { if (perlu(r) && !D.sek) { main.replaceChildren(h('div', { class: 'kosong' }, 'Memuat data sekolah…')); await muat(); if (decodeURIComponent((location.hash || '#beranda').slice(1)) !== r) return; }
    main.replaceChildren(...(r === 'kejadian' ? vKejadian() : r.startsWith('k-') ? vSatu(r.slice(2)) : r === 'sekolah' ? vSekolah() : r === 'peta' ? vPeta() : r === 'tentang' ? vTentang() : vBeranda()));
  } catch (e) { console.error(e); main.replaceChildren(h('div', { class: 'kosong' }, 'Data gagal dimuat. Periksa koneksi, lalu muat ulang halaman.')); }
  if (gulir) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
get('data/kejadian.json').then((d) => { D.kej = d.kejadian; D.per = d.per; D.jml = d.jml_sekolah; document.getElementById('per').textContent = tgl(d.per); addEventListener('hashchange', () => tampil(true)); tampil(); })
  .catch((e) => { console.error(e); main.replaceChildren(h('div', { class: 'kosong' }, 'Data gagal dimuat. Periksa koneksi, lalu muat ulang halaman.')); });
})();
