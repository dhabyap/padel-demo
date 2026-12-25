/* =====================================================================
   padel.js: data client, booking, dan ilustrasi untuk SEMUA tema.
   Ganti isi KLUB di bawah -> kelima desain ikut berubah.
   Per client lewat URL: ?name= &phone= &address= &city= &lat= &lng=
   ===================================================================== */
const KLUB = {
  buka: 6, tutup: 23, malam: 16,                       // jam; "malam" = mulai tarif malam
  harga: { pagi: 150000, malam: 250000, weekend: 300000 },
  raket: 25000,
  lapangan: [
    { n: 'Lapangan 1', t: 'Indoor',  d: 'Kaca panoramik, lapangan utama' },
    { n: 'Lapangan 2', t: 'Indoor',  d: 'Kaca panoramik, lampu LED' },
    { n: 'Lapangan 3', t: 'Outdoor', d: 'Beratap, angin lebih terasa' },
    { n: 'Lapangan 4', t: 'Outdoor', d: 'Beratap, nyaman untuk pemula' }
  ],
  program: [
    { n: 'Kelas pemula',     d: 'Grip, posisi, servis, dan cara memakai kaca. Di akhir sesi kamu sudah main satu game penuh.', dur: '90 menit', isi: 'Maksimal 4 peserta', p: 150000, u: 'per orang' },
    { n: 'Americano sosial', d: 'Tiap ronde ganti partner dan lawan, skor dihitung sendiri-sendiri. Datang sendirian pun bisa.', dur: '2 jam', isi: '8 sampai 16 pemain', p: 120000, u: 'per orang' },
    { n: 'Liga mingguan',    d: 'Satu pertandingan tiap pekan dengan klasemen terbuka. Juara divisi naik kelas.', dur: '8 pekan', isi: 'Tim 2 orang', p: 400000, u: 'per tim' },
    { n: 'Coaching privat',  d: 'Pelatih membedah pukulanmu lalu menyusun latihan yang bisa diulang sendiri.', dur: '60 menit', isi: '1 sampai 4 pemain', p: 350000, u: 'per sesi' }
  ],
  member: [
    { n: 'Reguler', d: 'Tarif pagi di hari kerja, booking 7 hari lebih awal', p: 350000 },
    { n: 'Klub',    d: 'Tarif pagi di semua jam, sudah termasuk biaya liga', p: 750000 }
  ]
};

const P = (() => {
  /* ---------- data client ---------- */
  const q = new URLSearchParams(location.search), get = k => (q.get(k) || '').trim();
  const name = get('name') || 'Demo Padel', phone = get('phone'), address = get('address');
  let wa = phone.replace(/\D/g, '');
  if (wa[0] === '0') wa = '62' + wa.slice(1); else if (wa[0] === '8') wa = '62' + wa;
  const parts = address.split(',').map(s => s.trim()).filter(Boolean);
  const city = get('city') || (parts.find(s => /^(kota|kabupaten|kab\.?)\s/i.test(s)) || '').replace(/^(kota|kabupaten|kab\.?)\s+/i, '') || 'Bandung';
  const words = name.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w));
  const lat = get('lat'), lng = get('lng');
  const mapQ = encodeURIComponent(+lat && +lng ? lat + ',' + lng : name + ' ' + (address || city));
  const C = {
    name, city, wa,
    phone: phone || '0812-0000-0000 (contoh)',
    address: address || 'Alamat klub, ' + city,
    initials: words.slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'P',
    year: new Date().getFullYear(),
    maps: 'https://www.google.com/maps/search/?api=1&query=' + mapQ,
    embed: 'https://www.google.com/maps?q=' + mapQ + '&output=embed'
  };
  const waLink = t => 'https://wa.me/' + wa + '?text=' + encodeURIComponent(t);
  const send = t => window.open(waLink(t), '_blank', 'noopener');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function fill() {
    document.title = name + ' | Lapangan padel ' + city;
    $$('[data-c]').forEach(e => e.textContent = C[e.dataset.c]);          // selalu teks, tidak pernah HTML
    $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa || 'Halo ' + name + ', saya mau tanya jadwal dan harga lapangan padel.'); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-maps]').forEach(a => { a.href = C.maps; a.target = '_blank'; a.rel = 'noopener'; });
    $$('.menu a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false));
    $$('[data-fit]').forEach(e => {                                        // nama panjang mengecil sampai muat
      const fit = () => {
        e.style.fontSize = e.style.whiteSpace = '';
        const max = parseFloat(getComputedStyle(e).fontSize), r = document.createRange();
        r.selectNodeContents(e);
        const w = r.getBoundingClientRect().width, box = e.clientWidth;
        if (w <= box) return;
        const size = max * box / w * .985, min = +e.dataset.fit || 34;
        if (size < min) { e.style.whiteSpace = 'normal'; e.style.fontSize = Math.min(max, min * 1.15) + 'px'; }   // terlalu panjang: pecah baris
        else e.style.fontSize = size + 'px';
      };
      fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
    });
  }

  /* ---------- jadwal & harga ---------- */
  const rp = n => 'Rp\u00a0' + n.toLocaleString('id-ID'), rb = n => 'Rp ' + n / 1000 + 'rb';
  const jam = h => String(h).padStart(2, '0') + '.00';
  const hours = Array.from({ length: KLUB.tutup - KLUB.buka }, (_, i) => KLUB.buka + i);
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const now = new Date(), start = now.getHours() >= KLUB.tutup - 1 ? 1 : 0;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + start + i);
    return { d, today: !start && !i, hari: !start && !i ? 'Hari ini' : HARI[d.getDay()], tgl: d.getDate() + ' ' + BLN[d.getMonth()], full: HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] };
  });
  const isWeekend = d => d.getDay() % 6 === 0;
  const price = (d, h) => isWeekend(d) ? KLUB.harga.weekend : h >= KLUB.malam ? KLUB.harga.malam : KLUB.harga.pagi;
  /* CONTOH keterisian. Sambungkan ke sistem booking asli saat proyek jalan. */
  const taken = (day, c, h) => (day.today && h <= now.getHours()) || (day.d.getDate() * 131 + c * 17 + h * 29 + 7) % 11 < 4;
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const isoLong = s => { const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1, d); return HARI[t.getDay()] + ', ' + d + ' ' + BLN[m - 1] + ' ' + y; };

  /* Form booking -> WhatsApp. Label pesan diambil dari data-l tiap input. */
  function form(f) {
    const date = f.querySelector('[type=date]'), sel = f.querySelector('[data-jam]');
    if (sel) sel.innerHTML = hours.map(h => `<option ${h === 19 ? 'selected' : ''}>${jam(h)}</option>`).join('');
    if (date) { date.min = iso(now); date.value = iso(days[0].d); }
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      send('Halo ' + name + ', saya mau booking padel.\n' + $$('[data-l]', f).filter(i => i.value.trim())
        .map(i => i.dataset.l + ': ' + (i.type === 'date' ? isoLong(i.value) : i.value.trim())).join('\n'));
    });
  }

  /* ---------- ilustrasi: lapangan 3D asli (20 x 10 m) diproyeksikan ke SVG ---------- */
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

  const POSE = {
    siap:   { z: 0,   hip: .84, neck: [0, .14, 1.36], head: [0, .2, 1.6],  kL: [-.27, .2, .46], fL: [-.32, 0, .05], kR: [.27, .2, .46], fR: [.32, 0, .05], eL: [-.32, .3, 1.1], hL: [-.05, .52, 1.12], eR: [.34, .28, 1.08], hR: [.12, .52, 1.06], r: [-.1, .5, .8] },
    smash:  { z: .28, hip: .92, neck: [0, -.04, 1.46], head: [0, .02, 1.71], kL: [-.16, .26, .56], fL: [-.2, -.06, .2], kR: [.17, -.06, .48], fR: [.2, -.46, .34], eL: [-.36, .3, 1.62], hL: [-.42, .46, 1.92], eR: [.42, -.1, 1.72], hR: [.34, .1, 2.02], r: [-.12, .35, 1] },
    drive:  { z: 0,   hip: .84, neck: [.04, .12, 1.36], head: [.05, .2, 1.6], kL: [-.3, .3, .48], fL: [-.42, .2, .05], kR: [.3, -.02, .46], fR: [.44, -.26, .05], eL: [-.38, .34, 1.2], hL: [-.5, .6, 1.24], eR: [.5, .06, 1.08], hR: [.8, .2, .98], r: [.9, .3, .3] },
    rendah: { z: 0,   hip: .7,  neck: [.04, .3, 1.14], head: [.05, .42, 1.36], kL: [-.2, .46, .48], fL: [-.22, .44, .05], kR: [.24, -.14, .3], fR: [.28, -.6, .08], eL: [-.4, .3, 1.02], hL: [-.6, .16, 1.12], eR: [.4, .56, .92], hR: [.56, .86, .72], r: [.5, .75, .1] }
  };

  function court(o) {
    const { w, h, eye, at, f } = o, c = Object.assign({ line: '#fff', glass: '#fff', glassO: .16, frame: '#111', mesh: '#fff', net: '#fff', shadow: '#000', shadowO: .28 }, o.c);
    const F = unit(sub(at, eye)), R = unit(cross(F, Math.abs(F[2]) > .999 ? [0, 1, 0] : [0, 0, 1])), U = cross(R, F), sun = o.sun || [.5, -.35];
    const cx = o.cx ?? w / 2, cy = o.cy ?? h / 2;
    const K = p => { const d = sub(p, eye), z = Math.max(dot(d, F), .3); return [cx + f * dot(d, R) / z, cy - f * dot(d, U) / z, f / z, z]; };
    const n = v => v.toFixed(1), pt = p => { const k = K(p); return n(k[0]) + ' ' + n(k[1]); };
    const path = (ps, z = 1) => 'M' + ps.map(pt).join('L') + (z ? 'Z' : '');
    const poly = (ps, a) => `<path d="${path(ps)}" ${a}/>`, line = (a, b, wd, at2) => `<path d="${path([a, b], 0)}" stroke-width="${n(Math.max(.6, wd * K(a.map((v, i) => (v + b[i]) / 2))[2]))}" ${at2}/>`;
    const quad = (x0, y0, x1, y1) => [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]];
    const ln = (x0, y0, x1, y1) => x0 === x1 ? quad(x0 - .05, y0, x0 + .05, y1) : quad(x0, y0 - .05, x1, y0 + .05);
    let s = '';
    const clip = ps => ps.flatMap((p, i) => {                              // potong poligon yang lewat di belakang kamera
      const b = ps[(i + 1) % ps.length], dp = dot(sub(p, eye), F) - .4, db = dot(sub(b, eye), F) - .4, t = dp / (dp - db);
      return (dp >= 0 ? [p] : []).concat(dp * db < 0 ? [p.map((v, k) => v + (b[k] - v) * t)] : []);
    });
    if (c.apron) s += poly(clip(quad(-(o.ax || 7), -(o.ay || 13), o.ax || 7, o.ay || 13)), `fill="${c.apron}"`);
    s += poly(clip(quad(-5, -10, 5, 10)), `fill="${c.floor}"`);
    if (c.floor2) s += poly(quad(-5, -6.95, 5, 6.95), `fill="${c.floor2}"`);
    const marks = [[-5, 6.95, 5, 6.95], [-5, -6.95, 5, -6.95], [0, -7.15, 0, 7.15]];
    if (c.glow) marks.concat([[-5, -10, 5, -10], [-5, 10, 5, 10], [-5, -10, -5, 10], [5, -10, 5, 10]]).forEach(m => [.5, .24].forEach(k => s += line([m[0], m[1], 0], [m[2], m[3], 0], k, `stroke="${c.glow}" stroke-opacity=".2" stroke-linecap="round" fill="none"`)));
    s += marks.map(m => poly(ln(...m), `fill="${c.line}"`)).join('');

    /* bayangan net dan pemain dihitung dari arah matahari yang sama */
    const sh = p => [p[0] + p[2] * sun[0], p[1] + p[2] * sun[1], 0];
    let shadow = poly([[-5, 0, 0], [5, 0, 0], sh([5, 0, .9]), sh([-5, 0, .9])], 'opacity=".5"');

    const rig = pl => {
      const m = POSE[pl.pose], a = (pl.dir || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      const W = p => [pl.at[0] + p[0] * ca - p[1] * sa, pl.at[1] + p[0] * sa + p[1] * ca, p[2] + m.z];
      const hp = x => W([x, 0, m.hip]), sho = x => W([m.neck[0] + x, m.neck[1], m.neck[2]]);
      const j = { hL: hp(-.1), hR: hp(.1), sL: sho(-.19), sR: sho(.19) }, g = k => W(m[k]);
      const tip = unit(sub(W(m.r), W([0, 0, 0])));
      const seg = (a, b, t, col) => ({ a, b, t, col });
      const mid = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      return { m, j, tip, hand: g('hR'), head: g('head'), neck: W(m.neck), segs: [
        seg(j.hL, g('kL'), .19, 'skin'), seg(g('kL'), g('fL'), .13, 'skin'), seg(j.hR, g('kR'), .19, 'skin'), seg(g('kR'), g('fR'), .13, 'skin'),
        seg(mid(g('kL'), g('fL'), .72), g('fL'), .12, 'sock'), seg(mid(g('kR'), g('fR'), .72), g('fR'), .12, 'sock'),
        seg(j.hL, mid(j.hL, g('kL'), .62), .26, 'short'), seg(j.hR, mid(j.hR, g('kR'), .62), .26, 'short'),
        seg(g('fL'), W([m.fL[0], m.fL[1] + .17, Math.max(.05, m.fL[2] - .03)]), .11, 'shoe'), seg(g('fR'), W([m.fR[0], m.fR[1] + .17, Math.max(.05, m.fR[2] - .03)]), .11, 'shoe'),
        seg(j.sL, g('eL'), .11, 'skin'), seg(g('eL'), g('hL'), .09, 'skin'), seg(j.sR, g('eR'), .11, 'skin'), seg(g('eR'), g('hR'), .09, 'skin'),
        seg(j.sL, mid(j.sL, g('eL'), .55), .16, 'shirt'), seg(j.sR, mid(j.sR, g('eR'), .55), .16, 'shirt')
      ] };
    };
    const face = (r, view) => {                                           // kepala raket, selalu menghadap kamera
      const wx = unit(cross(r.tip, view)), ct = r.hand.map((v, i) => v + r.tip[i] * .3);
      return Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 2 * Math.PI, y = Math.cos(t), x = Math.sin(t) * (y < 0 ? 1 + y * .28 : 1); return ct.map((v, k) => v + r.tip[k] * y * .165 + wx[k] * x * .13); });
    };
    const L = (a, b, t, col) => line(a, b, t, `stroke="${col}" stroke-linecap="round" fill="none"`);
    const player = pl => {
      const r = rig(pl), col = Object.assign({ skin: '#b9764a', shirt: '#fff', short: '#1a1a1a', sock: '#fff', shoe: '#fff', hair: '#1c1512', racket: '#1a1a1a' }, pl.c);
      const dep = a => K(a)[3], T = [r.j.sL, r.j.sR, r.j.hR, r.j.hL], hd = K(r.head), hr = K(r.head.map((v, i) => v + (i === 2 ? .035 : 0) - F[i] * (dot(F, unit(sub(r.head, r.neck.map((v2, k) => k === 2 ? r.head[2] : v2)))) < 0 ? .0 : -.0)));
      const parts = r.segs.map((g, i) => ({ d: (dep(g.a) + dep(g.b)) / 2 - (g.col === 'skin' ? 0 : .06), s: L(g.a, g.b, g.t, col[g.col]) }));
      const tk = K(r.neck)[2];
      parts.push({ d: T.reduce((a, p) => a + dep(p), 0) / 4 - .02, s: `<path d="${path(T)}" fill="${col.shirt}" stroke="${col.shirt}" stroke-width="${n(.15 * tk)}" stroke-linejoin="round"/>` });
      parts.push({ d: dep(r.head), s: L(r.neck, r.head, .1, col.skin) + `<circle cx="${n(hd[0])}" cy="${n(hd[1])}" r="${n(.125 * hd[2])}" fill="${col.skin}"/><path d="M${n(hd[0] - .13 * hd[2])} ${n(hd[1])}a${n(.13 * hd[2])} ${n(.135 * hd[2])} 0 0 1 ${n(.26 * hd[2])} 0q${n(-.13 * hd[2])} ${n((Math.cos((pl.dir || 0) * Math.PI / 180) * F[1] > 0 ? .13 : -.09) * hd[2])} ${n(-.26 * hd[2])} 0Z" fill="${col.hair}"/>` });
      const R0 = face(r, F);
      parts.push({ d: dep(r.hand) - .1, s: L(r.hand.map((v, i) => v - r.tip[i] * .05), r.hand.map((v, i) => v + r.tip[i] * .16), .045, col.racket) + poly(R0, `fill="${col.racket}"`) });
      shadow += r.segs.map(g => L(sh(g.a), sh(g.b), g.t, c.shadow)).join('') + `<path d="${path(T.map(sh))}" fill="${c.shadow}" stroke="${c.shadow}" stroke-width="${n(.15 * tk)}" stroke-linejoin="round"/>` + L(sh(r.neck), sh(r.head), .2, c.shadow) + L(sh(r.hand), sh(r.hand.map((v, i) => v + r.tip[i] * .2)), .05, c.shadow) + poly(face(r, unit([sun[0], sun[1], -1])).map(sh), `fill="${c.shadow}"`);
      return parts.sort((a, b) => b.d - a.d).map(p => p.s).join('');
    };

    /* dinding: 3 m kaca + 1 m kawat di belakang, sisi samping berundak seperti lapangan standar */
    const V = (a, b, z0, z1) => [[...a, z0], [...b, z0], [...b, z1], [...a, z1]];
    const st = (a, b, t = .06) => line(a, b, t, `stroke="${c.frame}" stroke-linecap="square" fill="none"`);
    const glass = (a, b, z) => { const m = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return poly(V(a, b, 0, z), `fill="${c.glass}" fill-opacity="${c.glassO}"`) + `<path d="${path([[...m(.18), z], [...m(.46), z], [...m(.3), 0], [...m(.02), 0]])}" fill="${c.glass}" fill-opacity="${c.glassO * .7}"/>`; };
    const mesh = (a, b, z0, z1) => { let t = ''; const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(L2 / .4), g = i => [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k];
      for (let i = 1; i < k; i++) t += path([[...g(i), z0], [...g(i), z1]], 0); for (let z = z0 + .4; z < z1 - .05; z += .4) t += path([[...a, z], [...b, z]], 0);
      return `<path d="${t}" stroke="${c.mesh}" stroke-opacity="${c.meshO || .3}" stroke-width=".8" fill="none"/>`; };
    const back = y => { let t = ''; for (let x = -5; x < 5; x += 2) t += glass([x, y], [x + 2, y], 3); t += mesh([-5, y], [5, y], 3, 4); for (let x = -5; x <= 5; x += 2) t += st([x, y, 0], [x, y, 4]); return t + st([-5, y, 3], [5, y, 3]) + st([-5, y, 4], [5, y, 4]); };
    const side = x => { let t = ''; (o.open ? [1] : [-1, 1]).forEach(e => { t += glass([x, 10 * e], [x, 8 * e], 3) + glass([x, 8 * e], [x, 6 * e], 2) + mesh([x, 10 * e], [x, 8 * e], 3, 4) + mesh([x, 8 * e], [x, 6 * e], 2, 3) + mesh([x, 6 * e], [x, 1 * e], 0, 3);
        [[8, 4], [6, 3], [3.5, 3], [1, 3]].forEach(([y, z]) => t += st([x, y * e, 0], [x, y * e, z])); t += st([x, 8 * e, 3], [x, 1 * e, 3]) + st([x, 10 * e, 4], [x, 8 * e, 4]) + st([x, 10 * e, 3], [x, 8 * e, 3]) + st([x, 8 * e, 2], [x, 6 * e, 2]); }); if (o.open) { t += mesh([x, -6], [x, -1], 0, 3) + st([x, -6, 3], [x, -1, 3]); [6, 3.5, 1].forEach(y => t += st([x, -y, 0], [x, -y, 3])); } return t; };
    const walls = [['y', 10], ['y', -10], ['x', 5], ['x', -5]].filter(([a, v]) => !(o.hide || []).includes(a + v)).map(([a, v]) => ({ front: (a === 'y' ? eye[1] : eye[0]) * Math.sign(v) > Math.abs(v), s: a === 'y' ? back(v) : side(v) }));
    const net = () => { let t = ''; for (let x = -4.8; x < 5; x += .2) t += path([[x, 0, .06], [x, 0, .86]], 0); for (let z = .1; z < .86; z += .13) t += path([[-5, 0, z], [5, 0, z]], 0);
      return poly(V([-5, 0], [5, 0], 0, .88), `fill="${c.frame}" fill-opacity=".22"`) + `<path d="${t}" stroke="${c.net}" stroke-opacity=".45" stroke-width=".8" fill="none"/>` + poly(V([-5, 0], [5, 0], .82, .92), `fill="${c.net}"`) + st([-5, 0, 0], [-5, 0, 1.02], .09) + st([5, 0, 0], [5, 0, 1.02], .09); };
    const lamps = () => [[-5, 5], [-5, -5], [5, 5], [5, -5]].filter(l => !o.open || l[1] > 0).map(([x, y]) => { const i = x > 0 ? -1 : 1, a = [x, y, 6], b = [x + i * .8, y, 6.05]; return st([x, y, 3], a, .1) + st(a, b, .08) + line([x + i * .25, y, 5.98], b, .26, `stroke="${c.lamp || c.frame}" stroke-linecap="square" fill="none"`); });

    const items = (o.players || []).map(pl => ({ d: K([pl.at[0], pl.at[1], 1])[3], s: player(pl) }));
    items.push({ d: K([0, 0, .5])[3], s: net() });
    let ball = '';
    if (o.ball) { const b = K(o.ball), g = sh(o.ball), r = Math.max(o.ballMin || 4, .09 * b[2]), gk = K(g); shadow += `<ellipse cx="${n(gk[0])}" cy="${n(gk[1])}" rx="${n(r)}" ry="${n(r * .55)}" fill="${c.shadow}"/>`; ball = `<circle cx="${n(b[0])}" cy="${n(b[1])}" r="${n(r)}" fill="${c.ball || '#dff23a'}"/>`; if (o.trail) ball = `<path d="${path(o.trail.concat([o.ball]), 0)}" fill="none" stroke="${c.ball || '#dff23a'}" stroke-width="${n(r * .5)}" stroke-dasharray="${n(r * .1)} ${n(r * 1.7)}" stroke-linecap="round"/>` + ball; }
    s += `<g opacity="${c.shadowO}" fill="${c.shadow}">${shadow}</g>`;
    s += walls.filter(x => !x.front).map(x => x.s).join('') + (o.lamps ? lamps().join('') : '');
    s += items.sort((a, b) => b.d - a.d).map(i => i.s).join('') + ball + (o.noFront ? '' : walls.filter(x => x.front).map(x => x.s).join(''));
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${o.fit || 'xMidYMid slice'}" aria-hidden="true">${(o.before || '')}${s}${o.after || ''}</svg>`;
  }

  /* Gambar ulang sesuai ukuran elemen, jadi komposisi pas di HP dan desktop. */
  function scene(sel, make) {
    const el = $(sel); let last = '';
    const draw = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h || last === w + 'x' + h) return; last = w + 'x' + h; el.innerHTML = court({ w, h, ...make(w, h) }); };
    draw(); new ResizeObserver(draw).observe(el);
  }
  const horizon = (eye, at, f, cy) => cy - f * (eye[2] - at[2]) / Math.hypot(eye[0] - at[0], eye[1] - at[1]);

  /* Raket padel: kepala tetes air berlubang, tenggorokan terbuka, grip pendek. viewBox 400 x 720 */
  let uid = 0;
  function racket(c) {
    const id = 'r' + uid++, body = 'M200 14C92 14 26 96 26 204c0 92 52 160 112 214 22 20 30 40 32 70h60c2-30 10-50 32-70 60-54 112-122 112-214C374 96 308 14 200 14Z';
    let holes = ''; for (let y = 0; y < 9; y++) for (let x = -4; x <= 4; x++) { const X = 200 + x * 32 + (y % 2) * 16, Y = 82 + y * 28; if (((X - 200) / 132) ** 2 + ((Y - 196) / 132) ** 2 < 1) holes += `<circle cx="${X}" cy="${Y}" r="7.5"/>`; }
    return `<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
    <path d="M176 480h48v196q0 14-14 14h-20q-14 0-14-14Z" fill="${c.grip}"/><path d="${Array.from({ length: 8 }, (_, i) => `M176 ${520 + i * 21}l48-16`).join('')}" stroke="${c.wrap}" stroke-width="4"/><path d="M168 676h64v18q0 12-12 12h-40q-12 0-12-12Z" fill="${c.edge}"/>
    <path fill-rule="evenodd" d="${body}M200 392c-18 0-34 6-42 12 18 18 28 34 32 56h20c4-22 14-38 32-56-8-6-24-12-42-12Z" fill="${c.face}"/>
    <g clip-path="url(#${id})"><path d="M250 0C330 120 320 300 214 380v14c14 2 22 6 28 10-18 18-28 34-32 56v40h200V0Z" fill="${c.shade}"/>${c.stripe ? `<path d="M-20 300L420 120v44L-20 344Z" fill="${c.stripe}"/>` : ''}</g>
    <g fill="${c.hole}">${holes}</g><path d="M200 24C98 24 36 102 36 204c0 88 50 153 109 207" fill="none" stroke="${c.edge}" stroke-width="12" stroke-linecap="round"/><path d="M200 24c102 0 164 78 164 180 0 88-50 153-109 207" fill="none" stroke="${c.edge}" stroke-width="12" stroke-linecap="round"/>`;
  }
  const ball = (x, y, r, a, b, l) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><path d="M${x + r * .5} ${y - r * .866}A${r} ${r} 0 0 1 ${x - r * .5} ${y + r * .866}A${r * 1.25} ${r * 1.25} 0 0 0 ${x + r * .5} ${y - r * .866}Z" fill="${b}"/><path d="M${x - r * .8} ${y - r * .6}Q${x} ${y - r * .1} ${x + r * .3} ${y - r * .954}M${x - r * .3} ${y + r * .954}Q${x} ${y + r * .1} ${x + r * .8} ${y + r * .6}" fill="none" stroke="${l}" stroke-width="${r * .08}"/>`;

  return { C, $, $$, fill, send, rp, rb, jam, hours, days, price, taken, form, court, scene, horizon, racket, ball, isWeekend };
})();
