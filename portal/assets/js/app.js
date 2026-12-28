/* Portal Seknas SPAB: situs statis tanpa kerangka kerja.
   Semua isi dibaca dari folder data/, jadi pemutakhiran cukup mengubah berkas JSON. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f = n => n == null ? '–' : new Intl.NumberFormat('id-ID').format(n);
const d1 = n => Number(n).toFixed(1).replace('.', ',');
const BLN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const tgl = s => { const [y,m,d] = String(s || '').split('-').map(Number); return !y ? 'Tanggal belum tercatat' : `${d ? d + ' ' : ''}${m ? BLN[m-1] + ' ' : ''}${y}`; };
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const luar = 'target="_blank" rel="noopener"';
const mb = k => k == null ? '' : k >= 1024 ? d1(k/1024) + ' MB' : k + ' KB';

const JENIS = {'modul':'Modul','pedoman':'Pedoman dan juknis','kie':'Media edukasi','regulasi-nasional':'Regulasi nasional','regulasi-daerah':'Regulasi daerah','surat-edaran':'Surat dan edaran','kerangka':'Kerangka dan peta jalan','laporan':'Laporan','lainnya':'Lainnya'};
const PILAR = {1:'Fasilitas aman',2:'Manajemen bencana',3:'Pendidikan risiko'}, FASE = {pra:'Prabencana',darurat:'Darurat',pasca:'Pascabencana'};
const STATUS = {darurat:['Tanggap darurat','merah'],pemantauan:['Pemantauan','merah'],pemulihan:['Pemulihan','kuning'],selesai:['Selesai','abu']};
const IK = {
 gempa:'<path d="M2 13h4l2-5 3 10 3-14 3 12 2-3h3"/>', ombak:'<path d="M2 18c3 0 3-2 6-2s3 2 6 2 3-2 8-2M3 13C4 7 9 3 15 4c4 .7 5 5 2 6-2 .6-3-1-2-2"/>',
 banjir:'<path d="M5 13V9l7-5 7 5v4M2 17c2.5 0 2.5-1.5 5-1.5S9.5 17 12 17s2.5-1.5 5-1.5 2.5 1.5 5 1.5M2 21c2.5 0 2.5-1.5 5-1.5S9.5 21 12 21s2.5-1.5 5-1.5 2.5 1.5 5 1.5"/>',
 longsor:'<path d="M2 21h20L6 5 2 8Z"/><circle cx="16" cy="9" r="2"/><circle cx="20" cy="13.5" r="1.5"/>', gunung:'<path d="m2 21 7-11h6l7 11ZM10 6c-1-2 1-3 2-4M14 7c0-2 2-2 2-4"/>',
 asap:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>', angin:'<path d="M4 4h16M6 8h13M8 12h9M10 16h5M12 20h2"/>', api:'<path d="M12 22c4 0 7-3 7-7 0-5-4-6-4-12-4 2-5 6-5 8-1-1-1.5-2-1.5-3C6 10 5 12 5 15c0 4 3 7 7 7Z"/>',
 cek:'<path d="M9 4h6v3H9ZM7 5H5v16h14V5h-2M8.5 14l2.5 2.5 4.5-5"/>', lapor:'<path d="M4 10v4h3l8 5V5l-8 5ZM18 9c1.5 1.5 1.5 4.5 0 6"/>', buku:'<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Zm0 0v14"/>',
 peta:'<path d="M12 21c5-6 7-8.5 7-12A7 7 0 0 0 5 9c0 3.5 2 6 7 12Z"/><circle cx="12" cy="9" r="2.5"/>', latih:'<path d="m2 9 10-5 10 5-10 5ZM6 11v5c3 3 9 3 12 0v-5"/>', perisai:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/>'};
const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;

const D = {}, HERO = $('#hero').outerHTML;
const ui = {bahaya:'gempa', cek:{}, dok:{q:'',jenis:'',pilar:'',fase:'',wil:'',n:12}, lap:'d18', prov:null, cat:{jenis:'',n:8}, kab:'', d18:false, lay:''};
try { Object.assign(ui.cek, JSON.parse(localStorage.getItem('spab-cek') || '{}')); } catch (e) {}
const simpan = () => { try { localStorage.setItem('spab-cek', JSON.stringify(ui.cek)); } catch (e) {} };
const kepala = (j, p) => `<section class="kepala"><h1>${j}</h1><p>${p}</p></section>`;
const pencet = (sel, cek) => $$(sel).forEach(b => b.setAttribute('aria-pressed', cek(b)));

/* ---------- potongan bersama ---------- */
const lbl = s => `<span class="lbl ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
function grafik(k) {
  if (k.batang) { const t = k.batang.bagian.reduce((s,b) => s + b[1], 0);
    return `<div><b>${esc(k.batang.judul)}</b><div class="tumpuk" aria-hidden="true">${k.batang.bagian.map(b => `<i class="${b[2]}" style="width:${b[1]/t*100}%"></i>`).join('')}</div><ul class="ket">${k.batang.bagian.map(b => `<li><i class="${b[2]}"></i>${esc(b[0])}<b>${f(b[1])}</b></li>`).join('')}</ul></div>`; }
  if (k.tren) { const m = Math.max(...k.tren.map(t => t.n)), p = k.tren.find(t => t.n === m);
    return `<div><b>Satuan pendidikan yang berhenti tatap muka</b><p>Puncak ${f(m)} pada ${esc(p.p)} 2026</p><div class="tren" aria-hidden="true">${k.tren.map(t => `<i class="${t.n === m ? 'puncak' : ''}" style="height:${t.n/m*100}%" title="${esc(t.p)}: ${f(t.n)}"></i>`).join('')}</div><div class="tren-x"><span>${esc(k.tren[0].p)}</span><span>${esc(k.tren.at(-1).p)}</span></div></div>`; }
  return '';
}
const kartuKej = k => `<article class="kj"><span class="meta">${lbl(k.status)}Data ${tgl(k.data_per)}</span><h3>${esc(k.nama)}</h3><b class="angka">${f(k.satpen)}</b><span>${esc(k.label)}</span>${grafik(k)}<a class="akhir" href="#situasi">Rincian penanganan</a></article>`;
const baris = b => `<a class="brt" href="${esc(b.url)}" ${luar}><b>${esc(b.judul)}</b><span>${tgl(b.tanggal)}${b.sumber ? ' · ' + esc(b.sumber) : ''}${D.wil[b.wilayah] ? ' · ' + esc(D.wil[b.wilayah].nama) : ''}</span></a>`;
const blokBahaya = () => `<div class="bahaya" role="group" aria-label="Pilih jenis bahaya">${D.pd.bahaya.map(b => `<button data-bh="${b.id}" aria-pressed="${ui.bahaya === b.id}">${ik(b.ikon)}${esc(b.nama)}</button>`).join('')}</div><div id="fase" aria-live="polite"></div>`;
function gambarFase(ringkas) {
  const b = D.pd.bahaya.find(x => x.id === ui.bahaya), ol = a => `<ol>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  $('#fase').className = 'fase';
  $('#fase').innerHTML = `<div><h3>Sebelum</h3>${ol(b.pra)}</div><div class="kini"><h3>Saat ${esc(b.nama.toLowerCase())}</h3>${ol(b.saat)}</div><div><h3>Setelah</h3>${ol(b.pasca)}</div>`;
  $$('[data-bh]').forEach(t => t.onclick = () => { ui.bahaya = t.dataset.bh; pencet('[data-bh]', x => x === t); gambarFase(); });
  pencet('[data-bh]', x => x.dataset.bh === ui.bahaya);
}
const nomor = () => `<div class="nomor">${D.pd.nomor.map(([n,k]) => `<a href="tel:${n}"><b>${n}</b>${esc(k)}</a>`).join('')}</div>`;
const tanya = () => D.pd.tanya.map(([q,a,h,t]) => `<details><summary>${esc(q)}</summary><div><p>${esc(a)}</p><a href="${h}">${esc(t)}</a></div></details>`).join('');

/* ---------- peta ---------- */
const X0 = 94.6, Y0 = 6.4, prj = ([x,y]) => ((x-X0)*10).toFixed(1) + ' ' + ((Y0-y)*10).toFixed(1);
const poli = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
const SK = ['light-dark(#d3e9fa,#1c4a7a)','light-dark(#9fd2f5,#2a68a5)','light-dark(#56b0ec,#3f8fd6)','light-dark(#1b7cd2,#74bdf5)','light-dark(#0a469c,#c4e5ff)'], KOSONG = 'light-dark(#e6ecf2,#17324f)';
const lvl = (v, b) => SK[b.filter(x => v >= x).length];
const LAP = {
  d18: {nama:'Skor kesiapsiagaan', warna: w => w.d18 ? lvl(w.d18, [56,59,62,65]) : KOSONG, tip: w => w.d18 ? 'skor ' + d1(w.d18) : 'tanpa data', leg: ['< 56','56–59','59–62','62–65','65 ke atas'], ket:'Rata-rata skor D.18 Rapor Pendidikan 2026, kesiapsiagaan bencana dan perubahan iklim.'},
  kej: {nama:'Kejadian bencana', warna: w => w.n_kejadian ? lvl(w.n_kejadian, [4,8,12,20]) : KOSONG, tip: w => w.n_kejadian + ' catatan kejadian', leg: ['1–3','4–7','8–11','12–19','20 ke atas'], ket:'Jumlah catatan kejadian yang berdampak pada satuan pendidikan, terutama 2022–2026.'},
  reg: {nama:'Regulasi dan Sekber', warna: w => w.regulasi.length ? SK[Math.min(4, w.regulasi.length)] : KOSONG, tip: w => w.regulasi.length + ' dokumen', leg: [null,'1 dokumen','2','3','4 ke atas'], ket:'Dokumen regulasi SPAB daerah yang ada di arsip Seknas. Warna abu berarti belum ada di arsip.'}};
function peta(el, lap, klik) {
  const L = LAP[lap];
  el.innerHTML = `<svg viewBox="0 0 466 176" role="group" aria-label="Peta provinsi: ${L.nama}">${D.geo.features.map(x => { const k = x.properties.kode, w = D.wil[k]; return `<path tabindex="0" role="button" data-k="${esc(k)}" class="${ui.prov === k ? 'pilih-p' : ''}" style="fill:${ui.prov === k ? 'var(--kuning)' : L.warna(w)}" aria-label="${esc(w.nama)}, ${L.tip(w)}" d="${poli(x.geometry).map(p => p.map(r => 'M' + r.map(prj).join('L') + 'Z').join('')).join('')}"/>`; }).join('')}</svg><div class="tip"></div>`;
  const tip = $('.tip', el);
  $$('path', el).forEach(p => { const k = p.dataset.k;
    p.onclick = () => klik(k); p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); klik(k); } };
    p.onmousemove = e => { const b = el.getBoundingClientRect(); tip.style.cssText = `display:block;left:${Math.min(b.width-90, Math.max(90, e.clientX-b.left))}px;top:${e.clientY-b.top}px`; tip.textContent = D.wil[k].nama + ', ' + L.tip(D.wil[k]); };
    p.onmouseleave = () => tip.style.display = 'none'; });
}
const legenda = l => LAP[l].leg.map((t,i) => t ? `<span><i style="background:${SK[i]}"></i>${t}</span>` : '').join('');
const optProv = p => Object.values(D.wil).sort((a,b) => a.nama.localeCompare(b.nama)).map(w => `<option value="${esc(w.kode)}" ${p === w.kode ? 'selected' : ''}>${esc(w.nama)}</option>`).join('');
const keProv = k => location.hash = 'wilayah-' + slug(D.wil[k].nama);

/* ---------- halaman ---------- */
const H = {}, S = {};
H.beranda = () => HERO + `
<section class="band"><div class="judul"><h2>Apa yang ingin Anda lakukan?</h2></div><div class="tugas">
  ${[['#cek','cek','Cek kesiapan sekolah','15 butir, langsung terlihat hasilnya'],['#panduan','perisai','Tahu langkah saat bencana','Delapan jenis bahaya, tiga fase'],['#lapor','lapor','Melaporkan sekolah terdampak','Empat langkah melapor'],['#pustaka','buku','Mencari modul dan regulasi',D.dok.length + ' dokumen'],['#wilayah','peta','Melihat data daerah','Skor, kejadian, dan Sekber'],['#layanan','latih','Pelatihan dan layanan','Ruang GTK, InaRISK, dan lainnya']].map(t => `<a href="${t[0]}">${ik(t[1])}<b>${t[2]}</b><span>${t[3]}</span></a>`).join('')}</div></section>
<section class="band biru"><div class="judul"><div><h2>Situasi pendidikan di wilayah bencana</h2><p style="color:#cfe4f8">Tiga kejadian besar yang ditangani pada 2025–2026.</p></div><a class="tb k" href="#situasi">Semua kejadian</a></div><div class="kejadian">${D.kej.filter(k => k.satpen).map(kartuKej).join('')}</div></section>
<section class="band soft"><div class="judul"><div><h2>Langkah menghadapi setiap bahaya</h2><p>Pilih bahaya yang paling mungkin terjadi di sekitar sekolah Anda.</p></div></div>${blokBahaya()}</section>
<section class="band"><div class="judul"><div><h2>Kesiapsiagaan sekolah per provinsi</h2><p>${LAP.d18.ket} Ketuk provinsi untuk membuka profilnya.</p></div><a class="tb g" href="#wilayah">Buka peta lengkap</a></div><div><div class="peta" id="peta"></div><div class="leg">${legenda('d18')}</div></div></section>
<section class="band soft"><div class="judul"><h2>Kalender SPAB</h2></div><div class="kal">${D.pd.kalender.map(k => `<div><time>${esc(k[0])}</time><b>${esc(k[1])}</b><span>${esc(k[2])}</span></div>`).join('')}</div></section>
<section class="band"><div class="judul"><h2>Kabar terbaru</h2><a class="tb g" href="#kabar">Semua kabar</a></div>${blokKabar(D.ber.slice(0,5))}</section>`;
S.beranda = () => { gambarFase(); peta($('#peta'), 'd18', keProv); };
const blokKabar = r => { const [u, ...s] = r; return `<div class="kabar"><article class="utama"><span class="meta">${tgl(u.tanggal)}${D.wil[u.wilayah] ? ' · ' + esc(D.wil[u.wilayah].nama) : ''}</span><h3><a href="${esc(u.url)}" ${luar}>${esc(u.judul)}</a></h3>${u.sumber ? `<span>Sumber: ${esc(u.sumber)}</span>` : ''}</article><div>${s.map(baris).join('')}</div></div>`; };

H.situasi = () => { const md = D.cfg.mode_darurat, js = [...new Set(D.cat.map(c => c.jenis))].sort((a,b) => (a === 'Lainnya') - (b === 'Lainnya') || D.cat.filter(c => c.jenis === b).length - D.cat.filter(c => c.jenis === a).length);
  return kepala('Situasi pendidikan di wilayah bencana', md.aktif ? esc(md.pesan) : `Tidak ada status tanggap darurat nasional yang diumumkan Seknas SPAB. Dimutakhirkan ${tgl(D.cfg.diperbarui)}; angka masih dapat berubah.`) + `
<section class="band">${D.kej.map(k => `<article class="besar" id="k-${k.id}"><div class="kolom"><span class="meta">${lbl(k.status)}${esc(k.jenis)} · ${tgl(k.mulai)}</span><h2>${esc(k.nama)}</h2>${k.satpen ? `<div><b class="angka">${f(k.satpen)}</b><br>${esc(k.label)}</div>` : ''}<p>${esc(k.ringkasan)}</p></div>
  <div class="kolom">${grafik(k)}<p class="kecil">Wilayah: ${k.provinsi.length > 6 ? k.provinsi.length + ' provinsi pada peta dasar, terutama Sumatera dan Kalimantan' : k.provinsi.map(p => esc(D.wil[p].nama)).join(', ')}.${k.rujukan ? ' Rujukan: ' + esc(k.rujukan) + '.' : ''}<br>Sumber: ${esc(k.sumber)}.</p><a class="tb" href="${esc(k.tautan)}" ${luar}>Buka dasbor</a></div>
  ${k.penanganan.length ? `<details><summary>Rincian penanganan (${k.penanganan.length} program)</summary><div><dl class="kerja">${k.penanganan.map(p => `<div><dt>${esc(p[0])} <span class="lbl ${p[2] === 'Selesai' ? '' : 'kuning'}">${esc(p[2])}</span></dt><dd>${esc(p[1])}</dd></div>`).join('')}</dl></div></details>` : ''}</article>`).join('')}</section>
<section class="band biru" id="lapor"><div class="judul"><div><h2>Sekolah Anda terdampak? Laporkan dalam empat langkah</h2><p style="color:#cfe4f8">Laporan diterima dinas pendidikan atau instansi pembina. Situs ini tidak menerima laporan secara langsung.</p></div></div>
  <ol class="langkah"><li><b>Pastikan semua selamat</b>Evakuasi, hitung warga sekolah, dan hubungi 112 atau 117 bila perlu pertolongan.</li><li><b>Catat kondisi</b>NPSN, jumlah murid dan guru, ruang rusak, akses jalan, dan foto kerusakan.</li><li><b>Sampaikan ke dinas</b>SD dan SMP ke kabupaten/kota; SMA, SMK, dan SLB ke provinsi; madrasah ke Kementerian Agama.</li><li><b>Lanjutkan pembelajaran</b>Sepakati moda belajar darurat, lalu perbarui laporan bila kebutuhan berubah.</li></ol></section>
<section class="band"><div class="judul"><div><h2>Catatan kejadian lain</h2><p>${D.cat.length} catatan, termasuk rekap 2022–2025. Kejadian terbaru ditampilkan lebih dahulu.</p></div></div><div class="chips geser" role="group" aria-label="Jenis kejadian"><button class="chip" data-cj="">Semua</button>${js.map(j => `<button class="chip" data-cj="${esc(j)}">${esc(j)}<small>${D.cat.filter(c => c.jenis === j).length}</small></button>`).join('')}</div><div id="cat" style="margin-top:14px"></div></section>`; };
S.situasi = () => { const g = () => { const r = D.cat.filter(c => !ui.cat.jenis || c.jenis === ui.cat.jenis); pencet('[data-cj]', b => b.dataset.cj === ui.cat.jenis);
    $('#cat').innerHTML = r.slice(0, ui.cat.n).map(c => `<div class="baris"><time>${tgl(c.tanggal)}</time><b>${esc(c.nama)}<small>${esc(c.jenis)}${c.prov.length ? ' · ' + c.prov.slice(0,3).map(p => esc(D.wil[p].nama)).join(', ') + (c.prov.length > 3 ? `, dan ${c.prov.length-3} lainnya` : '') : ''}</small></b><span>${c.satpen ? f(c.satpen) + ' sekolah' : 'Didata'}</span></div>`).join('') + (r.length > ui.cat.n ? `<div class="tengah"><button class="tb g" id="cat-lagi">Tampilkan lagi (${r.length - ui.cat.n})</button></div>` : '');
    const b = $('#cat-lagi'); if (b) b.onclick = () => { ui.cat.n += 20; g(); }; };
  $$('[data-cj]').forEach(b => b.onclick = () => { ui.cat = {jenis:b.dataset.cj, n:8}; g(); }); g(); };

H.panduan = () => kepala('Panduan kesiapsiagaan sekolah', 'Langkah ringkas sebelum, saat, dan setelah bencana untuk kepala sekolah, guru, murid, dan orang tua.') + `
<section class="band soft">${blokBahaya()}<p class="kecil" style="margin-top:18px">${esc(D.pd.sumber)}</p></section>
<section class="band"><div class="judul"><div><h2>Nomor darurat</h2><p>Ketuk untuk menelepon. Simpan juga nomor BPBD dan puskesmas terdekat.</p></div></div>${nomor()}</section>
<section class="band biru"><div class="judul" style="margin:0"><div><h2>Sudah siapkah sekolah Anda?</h2><p style="color:#cfe4f8">Jawab 15 butir dan lihat bagian yang perlu didahulukan.</p></div><a class="tb k" href="#cek">Mulai cek kesiapan</a></div></section>
<section class="band"><div class="judul"><h2>Dokumen untuk situasi darurat</h2><a class="tb g" href="#pustaka" data-saring="darurat">Semua dokumen darurat</a></div><div class="dok">${D.dok.filter(d => d.fase.includes('darurat') && d.tersedia && d.jenis !== 'regulasi-daerah').slice(0,6).map(kartuDok).join('')}</div></section>`;
S.panduan = () => gambarFase();

H.cek = () => kepala('Cek kesiapan sekolah', 'Centang yang sudah terpenuhi. Jawaban hanya tersimpan di peramban Anda dan tidak dikirim ke mana pun.') + `
<section class="band"><div class="cek"><form id="f-cek">${D.pd.cek.map(p => `<fieldset><legend>Pilar ${p.pilar}: ${esc(p.nama)}</legend>${p.butir.map((b,i) => `<label for="c${p.pilar}-${i}"><input type="checkbox" id="c${p.pilar}-${i}" ${ui.cek[`c${p.pilar}-${i}`] ? 'checked' : ''}><span>${esc(b)}</span></label>`).join('')}</fieldset>`).join('')}</form><aside class="skor" id="skor" aria-live="polite"></aside></div></section>`;
function skor() {
  const r = D.pd.cek.map(p => ({...p, ok: p.butir.filter((_,i) => ui.cek[`c${p.pilar}-${i}`]).length})), n = r.reduce((s,p) => s + p.ok, 0), t = r.reduce((s,p) => s + p.butir.length, 0);
  const kurang = r.flatMap(p => p.butir.filter((_,i) => !ui.cek[`c${p.pilar}-${i}`])).slice(0,3), lemah = [...r].sort((a,b) => a.ok/a.butir.length - b.ok/b.butir.length)[0];
  $('#skor').innerHTML = `<b class="angka">${n}/${t}</b><p>${n === 0 ? 'Mulai dengan mencentang butir yang sudah terpenuhi.' : n === t ? 'Semua butir terpenuhi. Pertahankan dengan simulasi dan pemeriksaan berkala.' : 'butir terpenuhi'}</p>${r.map(p => `<div class="ukur"><span>${esc(p.nama)}<b>${p.ok}/${p.butir.length}</b></span><i><u style="width:${p.ok/p.butir.length*100}%"></u></i></div>`).join('')}
    ${n && n < t ? `<b>Dahulukan</b><ul>${kurang.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}<div class="chips"><a class="tb k" href="#pustaka" data-pilar="${lemah.pilar}">Modul Pilar ${lemah.pilar}</a><button class="chip" id="ulang">Ulangi</button></div><p class="kecil">Alat bantu awal, bukan pengganti evaluasi mandiri di InaRISK Personal.</p>`;
  $('#ulang').onclick = () => { ui.cek = {}; simpan(); render(); };
}
S.cek = () => { $('#f-cek').onchange = e => { ui.cek[e.target.id] = e.target.checked; simpan(); skor(); }; $('#f-cek').onsubmit = e => e.preventDefault(); skor(); };

/* Pustaka */
const kartuDok = d => `<article><span class="meta"><span class="lbl">${JENIS[d.jenis]}</span>${d.tahun || ''}${D.wil[d.wilayah] ? ' ' + esc(D.wil[d.wilayah].nama) : ''}${d.bahasa === 'en' ? ' English' : ''}<span class="pl" role="img" aria-label="Pilar ${d.pilar.join(', ')}">${d.pilar.map(p => `<i style="background:var(--p${p})">${p}</i>`).join('')}</span></span><h3>${esc(d.judul)}</h3><p>${esc(d.ringkasan)}</p><div class="akhir">${d.tersedia ? `<a class="tb" href="${esc(encodeURI(decodeURI(d.url)))}" ${luar} aria-label="Buka PDF ${esc(d.judul)}">Buka PDF</a>${mb(d.ukuran_kb)}` : `<span class="lbl kuning">${esc(d.status || 'Berkas belum tersedia')}</span>${d.tautan_internal ? `<a href="${d.tautan_internal}">Lihat ringkasan target</a>` : ''}`}</div></article>`;
const teksDok = d => norm([d.judul, d.ringkasan, d.tag.join(' '), JENIS[d.jenis], D.wil[d.wilayah]?.nama, d.pilar.map(p => 'pilar ' + p).join(' ')].join(' '));
H.pustaka = () => kepala('Pustaka SPAB', `${D.dok.length} dokumen: modul, pedoman, regulasi, dan media edukasi. Gunakan pencarian atau saringan di bawah ini.`) + `
<section class="band"><div class="chips geser" role="group" aria-label="Jenis dokumen"><button class="chip" data-jn="">Semua</button>${Object.entries(JENIS).map(([k,v]) => `<button class="chip" data-jn="${k}">${v}<small>${D.dok.filter(d => d.jenis === k).length}</small></button>`).join('')}</div>
<div class="saring"><div><label class="sr" for="dq">Cari dokumen</label><input id="dq" type="search" placeholder="Cari judul atau topik"></div><div><label class="sr" for="dp">Pilar</label><select id="dp"><option value="">Semua pilar</option>${Object.entries(PILAR).map(([k,v]) => `<option value="${k}">${k}. ${v}</option>`).join('')}</select></div><div><label class="sr" for="df">Fase</label><select id="df"><option value="">Semua fase</option>${Object.entries(FASE).map(([k,v]) => `<option value="${k}">${v}</option>`).join('')}</select></div><div><label class="sr" for="dw">Wilayah</label><select id="dw"><option value="">Semua wilayah</option>${optProv(ui.dok.wil)}</select></div></div>
<div class="meta" style="margin-bottom:14px"><span id="dn" aria-live="polite"></span><button class="chip" id="dr">Hapus saringan</button></div><div class="dok" id="dl"></div><div class="tengah" id="dm"></div></section>`;
S.pustaka = () => { const s = ui.dok, M = {dq:'q',dp:'pilar',df:'fase',dw:'wil'};
  const g = () => { const ws = norm(s.q).split(/\s+/).filter(Boolean), r = D.dok.filter(d => (!s.jenis || d.jenis === s.jenis) && (!s.pilar || d.pilar.includes(+s.pilar)) && (!s.fase || d.fase.includes(s.fase)) && (!s.wil || d.wilayah === s.wil) && ws.every(w => teksDok(d).includes(w))).sort((a,b) => b.tersedia - a.tersedia || (b.tahun||0) - (a.tahun||0));
    pencet('[data-jn]', b => b.dataset.jn === s.jenis); $('#dn').textContent = `${r.length} dokumen ditemukan`; $('#dr').hidden = !(s.q || s.jenis || s.pilar || s.fase || s.wil);
    $('#dl').innerHTML = r.slice(0, s.n).map(kartuDok).join('') || '<div class="kosong">Tidak ada dokumen yang cocok. Kurangi saringan atau coba kata lain.</div>';
    $('#dm').innerHTML = r.length > s.n ? `<button class="tb g">Tampilkan lagi (${r.length - s.n})</button>` : ''; const b = $('#dm button'); if (b) b.onclick = () => { s.n += 12; g(); }; };
  for (const i in M) { const e = $('#' + i); e.value = s[M[i]]; e.oninput = () => { s[M[i]] = e.value; s.n = 12; g(); }; }
  $$('[data-jn]').forEach(b => b.onclick = () => { s.jenis = b.dataset.jn; s.n = 12; g(); });
  $('#dr').onclick = () => { Object.assign(s, {q:'',jenis:'',pilar:'',fase:'',wil:'',n:12}); for (const i in M) $('#' + i).value = ''; g(); }; g(); };

/* Data */
H.data = () => { const st = D.st, mx = Math.max(...st.tahunan.map(x => x[1])), jm = st.jenis[0][1], pj = D.pj; let kel = '';
  const v = (n,s) => s === '%' ? n + '%' : n >= 1e6 ? (n/1e6).toLocaleString('id-ID',{maximumFractionDigits:1}) + ' juta' : f(n);
  return kepala('Data SPAB nasional', 'Dampak bencana pada sekolah dan capaian kesiapsiagaan, lengkap dengan sumber dan tanggal data.') + `
<section class="band dua-b"><div class="dua"><div><h2>Sekolah terdampak naik lebih dari tujuh kali lipat sejak 2022</h2><div class="kolom-th">${st.tahunan.map(([t,n]) => `<div><b>${f(n)}</b><i style="height:${n/mx*78}%"></i>${t}</div>`).join('')}</div><p class="kecil">${esc(st.tahunan_ket)}</p></div>
<div><h2>Banjir paling sering tercatat</h2><div class="btg">${st.jenis.filter(x => x[0] !== 'Lainnya').slice(0,8).map(([j,n]) => `<label>${esc(j)}</label><span><i style="width:${n/jm*100}%"></i></span><b>${n}</b>`).join('')}</div><p class="kecil">${esc(st.jenis_ket)}</p></div></div></section>
<section class="band biru"><h2>Peta Jalan SPAB 2026–2029</h2><p>${esc(pj.status)}</p></section>
<section class="band"><div class="dua"><div><h2>Titik awal: hasil evaluasi InaRISK 2024</h2><p class="kecil">Persentase satuan pendidikan yang memenuhi setiap butir.</p>${pj.evaluasi_inarisk_2024.map(p => `<h3 style="margin-top:20px">Pilar ${p.pilar}: ${esc(p.nama)}</h3><div class="btg">${p.butir.map(([n,x]) => `<label>${esc(n)}</label><span><i style="width:${x}%"></i></span><b>${x}%</b>`).join('')}</div>`).join('')}</div>
<div><h2>DI Yogyakarta memimpin kesiapsiagaan, Papua Pegunungan terendah</h2><p class="kecil">Skor D.18 Rapor Pendidikan 2026 per provinsi. Rata-rata nasional 61,3.</p><div id="d18"></div></div></div></section>
<section class="band soft"><div class="judul"><h2>Dasbor untuk penelusuran lebih rinci</h2></div><div class="dasbor">${D.das.map(d => `<a href="${esc(d.url)}" ${luar}><h3>${esc(d.judul)}</h3><span>${esc(d.ringkas)}</span><small>${esc(d.oleh)}, data ${esc(d.data_per)}</small></a>`).join('')}</div></section>`; };
S.data = () => { const r = Object.values(D.wil).flatMap(w => Object.entries(w.d18_rinci || {}).map(([n,x]) => [n, x.skor])).sort((a,b) => b[1]-a[1]);
  const b = x => `<label>${esc(x[0])}</label><span><i style="width:${x[1]}%"></i></span><b>${d1(x[1])}</b>`;
  const g = () => { $('#d18').innerHTML = ui.d18 ? `<div class="btg">${r.map(b).join('')}</div>` : `<h3 style="margin-top:20px">Lima tertinggi</h3><div class="btg">${r.slice(0,5).map(b).join('')}</div><h3 style="margin-top:20px">Lima terendah</h3><div class="btg">${r.slice(-5).map(b).join('')}</div>`;
    $('#d18').insertAdjacentHTML('beforeend', `<button class="tb g" style="margin-top:18px">${ui.d18 ? 'Ringkas' : `Tampilkan ${r.length} provinsi`}</button>`); $('#d18 button').onclick = () => { ui.d18 = !ui.d18; g(); }; }; g(); };

/* Wilayah */
H.wilayah = () => kepala('Profil wilayah', 'Skor kesiapsiagaan, kejadian bencana, serta regulasi dan Sekber SPAB di setiap provinsi.') + `
<section class="band"><div class="wil"><div><label class="sr" for="pv">Pilih provinsi</label><select id="pv" class="pilih"><option value="">Pilih provinsi</option>${optProv(ui.prov)}</select><div class="chips" style="margin-top:14px" role="group" aria-label="Lapisan peta">${Object.entries(LAP).map(([k,l]) => `<button class="chip" data-lp="${k}">${l.nama}</button>`).join('')}</div><div class="peta" id="peta"></div><div class="leg" id="leg"></div><p class="kecil"><span id="lket"></span> Peta dasar memuat 34 provinsi; empat provinsi baru di Papua digabung ke provinsi induknya.</p></div><aside class="panel" id="panel" aria-live="polite"></aside></div></section>`;
S.wilayah = () => { const g = () => { pencet('[data-lp]', b => b.dataset.lp === ui.lap); peta($('#peta'), ui.lap, pilih); $('#leg').innerHTML = legenda(ui.lap); $('#lket').textContent = LAP[ui.lap].ket; $('#pv').value = ui.prov || ''; panel(); };
  const pilih = k => { ui.prov = k; try { history.replaceState(null, '', '#wilayah-' + slug(D.wil[k].nama)); } catch (e) {} g(); if (innerWidth < 940) $('#panel').scrollIntoView({block:'start'}); };
  $$('[data-lp]').forEach(b => b.onclick = () => { ui.lap = b.dataset.lp; g(); }); $('#pv').onchange = e => e.target.value ? pilih(e.target.value) : (ui.prov = null, g()); g(); };
const SUB = ['Pemahaman risiko bencana','Manajemen bencana','Sarana keselamatan','Pemahaman perubahan iklim','Kebijakan perubahan iklim','Pembelajaran perubahan iklim'];
function panel() {
  const w = D.wil[ui.prov], el = $('#panel');
  if (!w) { const t = Object.values(D.wil).filter(x => x.regulasi.length).sort((a,b) => b.regulasi.length - a.regulasi.length); el.innerHTML = `<h2>Pilih provinsi</h2><p>Ketuk peta atau gunakan daftar pilihan.</p><h3>Provinsi dengan regulasi SPAB di arsip (${t.length})</h3><div class="chips">${t.map(x => `<a class="chip" style="text-decoration:none" href="#wilayah-${slug(x.nama)}">${esc(x.nama)}</a>`).join('')}</div>`; return; }
  const rc = Object.entries(w.d18_rinci || {}), rg = w.regulasi.map(i => D.dok.find(d => d.id === i)).filter(Boolean), ct = D.cat.filter(c => c.prov.includes(w.kode)), br = D.ber.filter(b => b.wilayah === w.kode).slice(0,4), kj = D.kej.filter(k => k.provinsi.includes(w.kode)), s = w.sumatra;
  el.innerHTML = `<h2>${esc(w.nama)}</h2><div class="trio" style="margin-top:16px"><div><b>${w.d18 ? d1(w.d18) : '–'}</b>skor D.18 (nasional 61,3)</div><div><b>${w.n_kejadian}</b>catatan kejadian</div><div><b>${rg.length}</b>regulasi di arsip</div></div>
  ${rc.length ? `<h3>Rincian kesiapsiagaan</h3><div class="btg">${SUB.map((n,i) => { const x = rc.reduce((a,[,v]) => a + v.sub['D18_' + (i+1)], 0)/rc.length; return `<label>${n}</label><span><i style="width:${x}%"></i></span><b>${d1(x)}</b>`; }).join('')}</div>${rc.length > 1 ? `<p class="kecil">Rata-rata dari ${rc.map(([n,v]) => esc(n) + ' ' + d1(v.skor)).join(', ')}.</p>` : ''}` : ''}
  ${s ? `<h3>Banjir dan longsor Sumatera</h3><div class="trio"><div><b>${f(s.sekolah)}</b>sekolah terdampak</div><div><b>${f(s.selesai)}</b>revitalisasi selesai</div><div><b>${f(s.berat)}</b>rusak berat atau relokasi</div></div><p class="kecil">Terbanyak: ${s.kab.map(([k,n]) => `${esc(k)} (${f(n)})`).join(', ')}.</p>` : ''}
  <h3>Regulasi dan Sekber</h3>${rg.length ? `<ul>${rg.map(d => `<li>${d.tersedia ? `<a href="${esc(encodeURI(decodeURI(d.url)))}" ${luar}>${esc(d.judul)}</a>` : esc(d.judul)}</li>`).join('')}</ul>` : '<p class="kecil">Belum ada di arsip Seknas. Salinan dapat dikirim ke spab@kemendikdasmen.go.id.</p>'}
  ${kj.length + ct.length ? `<h3>Kejadian</h3><ul>${kj.map(k => `<li><a href="#situasi">${esc(k.nama)}</a>, ${tgl(k.mulai)}</li>`).join('')}${ct.slice(0,5).map(c => `<li>${esc(c.nama)}, ${tgl(c.tanggal)}</li>`).join('')}</ul>${ct.length > 5 ? `<p class="kecil">Dan ${ct.length-5} catatan lain.</p>` : ''}` : ''}
  ${br.length ? `<h3>Kabar</h3><ul>${br.map(b => `<li><a href="${esc(b.url)}" ${luar}>${esc(b.judul)}</a></li>`).join('')}</ul>` : ''}`;
}

H.kabar = () => kepala('Kabar SPAB', 'Berita kesiapsiagaan, penanganan darurat, dan pemulihan pendidikan. Naskah lengkap dibuka di laman sumber.') + `<section class="band"><div class="chips" role="group" aria-label="Fase" style="margin-bottom:24px"><button class="chip" data-kf="">Semua</button>${Object.entries(FASE).map(([k,v]) => `<button class="chip" data-kf="${k}">${v}</button>`).join('')}</div><div id="kb"></div></section>`;
S.kabar = () => { const g = () => { pencet('[data-kf]', b => b.dataset.kf === ui.kab); $('#kb').innerHTML = blokKabar(D.ber.filter(b => !ui.kab || b.fase === ui.kab)); }; $$('[data-kf]').forEach(b => b.onclick = () => { ui.kab = b.dataset.kf; g(); }); g(); };

H.tentang = () => kepala('Tentang SPAB', 'Satuan Pendidikan Aman Bencana adalah upaya agar warga sekolah tetap selamat dan pembelajaran tetap berjalan sebelum, saat, dan setelah bencana.') + `
<section class="band"><div class="judul"><h2>Tiga pilar</h2></div><div class="tiga"><div style="background:var(--p1)"><div class="no">1</div><h3>Fasilitas pembelajaran yang lebih aman</h3><p>Lahan, bangunan, dan tata ruang yang aman, inklusif, dan terpelihara.</p></div><div style="background:var(--p2)"><div class="no">2</div><h3>Manajemen bencana dan kesinambungan pendidikan</h3><p>Tim siaga, SOP, simulasi, dan rencana agar belajar cepat berjalan kembali.</p></div><div style="background:var(--p3)"><div class="no">3</div><h3>Pendidikan pengurangan risiko dan resiliensi</h3><p>Pengetahuan dan keterampilan menghadapi bencana dan dampak perubahan iklim.</p></div></div><p class="kecil" style="margin-top:14px">Selaras dengan Comprehensive School Safety Framework 2022–2030.</p></section>
<section class="band soft"><div class="judul"><h2>Pembagian peran pada tiga fase</h2></div><table class="stack"><thead><tr><th>Fase</th><th>Pemerintah pusat</th><th>Pemerintah daerah</th></tr></thead><tbody>
${[['Prabencana','Memadukan SPAB dalam perencanaan, mengidentifikasi risiko satuan pendidikan, menyusun petunjuk teknis bangunan aman, dan memfasilitasi peningkatan kapasitas.','Menetapkan sekolah prioritas, memastikan kelaikan bangunan, meningkatkan kapasitas pendidik, serta memasukkan SPAB dalam perencanaan dan penganggaran.'],['Tanggap darurat','Memantau penanganan darurat, memberikan bantuan bagi warga satuan pendidikan, dan menyampaikan kemajuan kepada masyarakat.','Mengoordinasikan bantuan, menetapkan kebijakan layanan pendidikan darurat, dan memberikan dukungan psikososial.'],['Pascabencana','Berkoordinasi dengan K/L dan daerah serta memantau rehabilitasi dan rekonstruksi satuan pendidikan.','Memfungsikan kembali sarana, memulihkan pembelajaran dan trauma, serta melaporkan kepada Kementerian.']].map(r => `<tr><td><b>${r[0]}</b></td><td data-l="Pemerintah pusat">${r[1]}</td><td data-l="Pemerintah daerah">${r[2]}</td></tr>`).join('')}</tbody></table></section>
<section class="band"><div class="dua"><div><h2>Kelembagaan</h2><p>Seknas SPAB ditetapkan melalui Kepmendikdasmen Nomor 143/P/2025 dan berkedudukan di Biro Umum dan Pengadaan Barang dan Jasa, Sekretariat Jenderal. Di daerah, koordinasi dijalankan Sekretariat Bersama (Sekber) SPAB. Bila Sekber belum ada, koordinasi dilaksanakan Balai Penjaminan Mutu Pendidikan.</p><h3 style="margin-top:22px">Dasar hukum</h3><ul><li>UU Nomor 24 Tahun 2007 tentang Penanggulangan Bencana</li><li>Permendikbud Nomor 33 Tahun 2019 tentang Penyelenggaraan Program SPAB</li><li>Persesjen Kemendikbudristek Nomor 6 Tahun 2023 tentang Petunjuk Teknis SPAB</li><li>Kepmendikdasmen Nomor 143/P/2025 tentang Seknas SPAB</li></ul></div>
<div><h2>Perjalanan SPAB</h2><dl class="lini"><dt>2006–2013</dt><dd>Konsorsium Pendidikan Bencana, SE Mendiknas 70a/MPN/SE/2010, dan Perka BNPB 4/2012.</dd><dt>2014–2018</dt><dd>Seknas SPAB dikelola Kemendikbud, Modul 3 Pilar, dan integrasi Dapodik dengan InaRISK.</dd><dt>2019–2025</dt><dd>Permendikbud 33/2019, Peta Jalan 2020–2024, Juknis 2023, dan Kepmendikdasmen 143/P/2025.</dd><dt>2026–2029</dt><dd>Peta Jalan SPAB periode berikutnya, dalam proses penetapan.</dd></dl></div></div></section>
<section class="band soft" id="tanya"><div class="judul"><h2>Pertanyaan yang sering diajukan</h2></div><div>${tanya()}</div></section>`;

H.layanan = () => kepala('Layanan dan kontak', 'Sistem yang dipakai dalam penyelenggaraan SPAB beserta kegunaannya.') + `
<section class="band"><div class="chips" role="group" aria-label="Pengguna" style="margin-bottom:18px">${[['','Semua'],['sekolah','Sekolah'],['daerah','Dinas dan BPBD'],['mitra','Mitra']].map(([k,v]) => `<button class="chip" data-ly="${k}">${v}</button>`).join('')}</div><div class="lay" id="ly"></div></section>
<section class="band soft"><div class="dua"><div><h2>Hubungi Seknas SPAB</h2><p style="font-size:18px"><a href="mailto:${esc(D.cfg.email)}">${esc(D.cfg.email)}</a><br><a href="${esc(D.cfg.instagram)}" ${luar}>Instagram @seknasspab</a></p><p>${esc(D.cfg.unit)}<br>${esc(D.cfg.alamat)}</p></div><div><h2>Punya regulasi atau praktik baik?</h2><p>Dinas pendidikan, BPBD, dan Sekber dapat mengirim peraturan, keputusan pembentukan Sekber, atau laporan kegiatan melalui surel agar tercantum di Pustaka dan peta wilayah.</p></div></div></section>`;
S.layanan = () => { const g = () => { pencet('[data-ly]', b => b.dataset.ly === ui.lay); $('#ly').innerHTML = D.lay.filter(l => !ui.lay || l.untuk.includes(ui.lay)).map(l => `<a href="${esc(l.url)}" ${luar}><b>${esc(l.nama)}</b><span>${esc(l.guna)}</span><br><small>${esc(l.oleh)}</small></a>`).join(''); }; $$('[data-ly]').forEach(b => b.onclick = () => { ui.lay = b.dataset.ly; g(); }); g(); };

/* ---------- pencarian langsung ---------- */
let INDEKS = [], asal = null;
const SIN = {sd:'sekolah',asap:'karhutla',lindu:'gempa',gempabumi:'gempa',jogja:'yogyakarta',ntt:'nusa tenggara timur',ntb:'nusa tenggara barat',sulteng:'sulawesi tengah',sulsel:'sulawesi selatan',sumbar:'sumatera barat',sumut:'sumatera utara',jatim:'jawa timur',jateng:'jawa tengah',jabar:'jawa barat',sumatra:'sumatera'};
function buatIndeks() {
  const t = (g,j,k,h,x,l) => INDEKS.push({g,j,k,h,l,t:norm(j + ' ' + k + ' ' + (x||'')),n:norm(j)});
  [['Cek kesiapan sekolah','Alat bantu 15 butir','cek','evaluasi mandiri'],['Lapor sekolah terdampak','Empat langkah melapor','lapor','melaporkan kerusakan'],['Data nasional','Dampak bencana, InaRISK, D.18','data','statistik grafik rapor pendidikan'],['Tentang SPAB','Pilar, peran, dan dasar hukum','tentang','permendikbud 33'],['Nomor darurat','112, 117, 115, 119, 113, 110','panduan','telepon bnpb basarnas ambulans']].forEach(x => t('Halaman', x[0], x[1], '#' + x[2], x[3]));
  D.pd.bahaya.forEach(b => t('Panduan', 'Panduan ' + b.nama.toLowerCase(), 'Sebelum, saat, dan setelah', '#panduan-' + b.id, b.saat.join(' ') + (b.id === 'asap' ? ' karhutla' : '')));
  D.kej.forEach(k => t('Kejadian', k.nama, STATUS[k.status][0] + (k.satpen ? ' · ' + f(k.satpen) + ' satuan pendidikan' : ''), '#situasi', k.ringkasan + ' ' + k.provinsi.map(p => D.wil[p].nama).join(' ')));
  Object.values(D.wil).forEach(w => t('Wilayah', w.nama, `Skor ${w.d18 ? d1(w.d18) : '–'} · ${w.n_kejadian} kejadian · ${w.regulasi.length} regulasi`, '#wilayah-' + slug(w.nama)));
  D.dok.forEach(d => t('Dokumen', d.judul, JENIS[d.jenis] + (d.tersedia ? ' · ' + mb(d.ukuran_kb) : ' · ' + (d.status || 'belum tersedia')), d.tersedia ? encodeURI(decodeURI(d.url)) : '#pustaka', teksDok(d), d.tersedia));
  D.das.forEach(d => t('Dasbor', d.judul, d.oleh + ' · ' + d.data_per, d.url, d.ringkas, 1));
  D.lay.forEach(l => t('Layanan', l.nama, l.oleh, l.url, l.guna, 1));
  D.pd.tanya.forEach(q => t('Tanya jawab', q[0], 'Pertanyaan umum', '#tanya', q[1]));
  D.ber.forEach(b => t('Kabar', b.judul, tgl(b.tanggal), b.url, D.wil[b.wilayah]?.nama, 1));
}
function cariKini() {
  const q = norm($('#q').value).trim(), el = $('#hasil');
  if (!q) { el.innerHTML = `<h3>Coba cari</h3><div class="chips">${['gempa','banjir','modul pilar 2','sekber','Aceh','psikososial','perubahan iklim'].map(x => `<button class="chip" data-isi="${x}">${x}</button>`).join('')}</div>`; $$('[data-isi]').forEach(b => b.onclick = () => { $('#q').value = b.dataset.isi; cariKini(); }); return; }
  const ws = q.split(/\s+/).flatMap(w => (SIN[w] || w).split(' ')), r = INDEKS.filter(x => ws.every(w => x.t.includes(w))), g = {};
  r.sort((a,b) => ws.every(w => b.n.includes(w)) - ws.every(w => a.n.includes(w))).forEach(x => (g[x.g] ??= []).push(x));
  el.innerHTML = r.length ? `<p class="kecil">${r.length} hasil</p>` + ['Halaman','Panduan','Kejadian','Wilayah','Dokumen','Dasbor','Layanan','Tanya jawab','Kabar'].filter(k => g[k]).map(k => `<h3>${k}</h3>${g[k].slice(0, k === 'Dokumen' ? 8 : 4).map(x => `<a href="${esc(x.h)}" ${x.l ? luar : ''}>${esc(x.j)}<small>${esc(x.k)}</small></a>`).join('')}`).join('') : '<div class="kosong">Tidak ditemukan. Coba kata yang lebih umum, misalnya “banjir” atau nama provinsi.</div>';
}
const bukaCari = q => { asal = document.activeElement; $('#cari').hidden = false; $('#q').value = q || ''; $('#q').focus(); cariKini(); }, tutupCari = () => { $('#cari').hidden = true; asal?.focus?.(); };
const menu = b => { $('#lembar').hidden = !b; $('#buka-menu').setAttribute('aria-expanded', b); if (b) $('#tutup-menu').focus(); };

/* ---------- rute ---------- */
const ALIAS = {pengetahuan:'pustaka', darurat:'situasi', lapor:'situasi', tanya:'tentang'};
function rute() {
  let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) {}
  if (h.startsWith('wilayah-')) { const w = Object.values(D.wil).find(x => slug(x.nama) === h.slice(8)); if (w) ui.prov = w.kode; return ['wilayah']; }
  if (h.startsWith('panduan-')) { if (D.pd.bahaya.some(b => b.id === h.slice(8))) ui.bahaya = h.slice(8); return ['panduan']; }
  return ALIAS[h] ? [ALIAS[h], h] : [H[h] ? h : 'beranda'];
}
let lalu = null;
function render() {
  $('#cari').hidden = true; const [r, jangkar] = rute(), m = $('#isi'); m.innerHTML = H[r](); S[r]?.();
  $$('.nav a,.bawah a').forEach(a => a.getAttribute('href') === '#' + r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = r === 'beranda' ? 'Portal Seknas SPAB' : $('h1').textContent + ' · Seknas SPAB';
  const t = jangkar && document.getElementById(jangkar);
  if (t) t.scrollIntoView(); else if (lalu !== null) { scrollTo(0,0); m.focus({preventScroll:true}); } lalu = r;
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cari]'); if (c && D.wil) return bukaCari(c.dataset.cari);
  const a = e.target.closest('a'); if (!a) { if (e.target.id === 'cari') tutupCari(); if (e.target.id === 'lembar') menu(false); return; }
  if (a.dataset.saring || a.dataset.pilar) Object.assign(ui.dok, {q:'',jenis:a.dataset.pilar ? 'modul' : '',wil:'',fase:a.dataset.saring || '',pilar:a.dataset.pilar || '',n:12});
  $('#cari').hidden = true; menu(false);
  if (a.getAttribute('href') === location.hash && a.hash && !a.classList.contains('skip')) { e.preventDefault(); render(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#cari').hidden) tutupCari(); menu(false); } if (e.key === '/' && D.wil && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); bukaCari(); } });
$('#buka-cari').onclick = () => D.wil && bukaCari(); $('#tutup-cari').onclick = tutupCari; $('#q').oninput = cariKini; $('#buka-menu').onclick = () => menu(true); $('#tutup-menu').onclick = () => menu(false);

(async () => {
  const B = {cfg:'config',dok:'dokumen',ber:'berita',kej:'kejadian',cat:'catatan-kejadian',das:'dasbor',pj:'peta-jalan',wil:'wilayah',lay:'layanan',pd:'panduan',st:'statistik',geo:'geo/provinsi'};
  const isi = await Promise.all(Object.values(B).map(n => fetch(`data/${n}.json`).then(r => { if (!r.ok) throw new Error(n); return r.json(); })));
  Object.keys(B).forEach((k,i) => D[k] = isi[i]); D.ber.sort((a,b) => b.tanggal.localeCompare(a.tanggal));
  $('#kaki-cat').textContent = `Sumber data: Seknas SPAB, Rapor Pendidikan 2026, InaRISK BNPB, dan arsip laman SPAB. Dimutakhirkan ${tgl(D.cfg.diperbarui)}.`;
  const md = D.cfg.mode_darurat; if (md.aktif) { $('#banner-darurat').hidden = false; $('#banner-darurat').innerHTML = `<b>${esc(md.judul)}</b><span>${esc(md.pesan)}</span><a href="#situasi">Lihat situasi</a>`; }
  buatIndeks(); addEventListener('hashchange', () => { if (location.hash !== '#isi') render(); }); render();
})().catch(e => { const m = $('.memuat') || $('#isi'); m.textContent = `Data gagal dimuat (${e.message}). Muat ulang halaman.`; console.error(e); });
}
