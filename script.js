const $ = id => document.getElementById(id);
const isi = $('isi');
let role = '';
let keranjang = [];
let ubah = -1;

const aksesMenu = {
  Admin: ['Beranda', 'Produk', 'Persediaan', 'Penjualan', 'Laporan', 'Anggaran'],
  Kasir: ['Beranda', 'Produk', 'Penjualan', 'Laporan'],
  Gudang: ['Beranda', 'Produk', 'Persediaan']
};

// ===== DATA CONTOH =====
const P = (nama, kayu, ukuran, harga, stok) => ({ nama, kayu, ukuran, harga, stok });
const B = (nama, satuan, stok, min) => ({ nama, satuan, stok, min });
const data = JSON.parse(localStorage.getItem('furnipapan')) || {
  produk: [
    P('Meja makan', 'Jati', '120x80 cm', 1500000, 8),
    P('Kursi makan', 'Jati', '45x45 cm', 350000, 24),
    P('Rak buku', 'Mahoni', '80x180 cm', 900000, 2),
    P('Lemari pakaian 2 pintu', 'Mahoni', '100x200 cm', 2500000, 5),
    P('Meja belajar', 'Pinus', '100x60 cm', 650000, 10),
    P('Meja TV', 'Sungkai', '150x40 cm', 850000, 6),
    P('Tempat tidur', 'Jati', '160x200 cm', 3200000, 3),
    P('Rak sepatu', 'Pinus', '70x90 cm', 275000, 15),
    P('Nakas', 'Mahoni', '45x50 cm', 400000, 9),
    P('Meja tamu', 'Trembesi', '100x60 cm', 1100000, 4),
    P('Bufet', 'Jati', '160x80 cm', 2100000, 2),
    P('Rak dapur', 'Sungkai', '90x150 cm', 750000, 7)
  ],
  bahan: [
    B('Papan jati', 'lembar', 40, 10), B('Papan mahoni', 'lembar', 25, 10),
    B('Papan pinus', 'lembar', 8, 10), B('Lem kayu', 'kg', 4, 5),
    B('Paku', 'kg', 12, 3), B('Engsel', 'buah', 60, 20), B('Cat pelitur', 'liter', 9, 5)
  ],
  jual: []
};

const simpan = () => localStorage.setItem('furnipapan', JSON.stringify(data));
const rp = n => 'Rp ' + n.toLocaleString('id-ID');
const aman = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const hariIni = () => new Date().toLocaleDateString('sv');
const tabel = (judul, baris) => '<table><tr>' + judul.map(j => `<th>${j}</th>`).join('') + '</tr>' +
  baris.map(b => '<tr>' + b.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table>';
const input = (id, label, tipe = 'text', nilai = '') =>
  `<label>${label}<input id="${id}" type="${tipe}" value="${aman(nilai)}" ${tipe === 'number' ? 'min="0"' : ''} required></label>`;

// ===== QRIS CONTOH (SIMULASI) =====
function qrisContoh() {
  let kotak = '';
  for (let y = 0; y < 15; y++) {
    for (let x = 0; x < 15; x++) {
      if ((x * 7 + y * 11 + x * y) % 5 < 2) kotak += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
  }
  return `<div style="width:220px; margin:0 auto 12px; padding:12px; border:2px dashed #b3362c; text-align:center">
    <b>CONTOH QRIS</b><br>Perabot Berkah<br>
    <svg viewBox="0 0 15 15" width="180" height="180">${kotak}</svg><br>
    <b style="color:#b3362c">SIMULASI, bukan untuk pembayaran</b>
  </div>`;
}

// ===== HALAMAN =====
const halaman = {
  Beranda() {
    const hari = data.jual.filter(j => j.tgl === hariIni()).reduce((a, j) => a + j.total, 0);
    const tipis = data.produk.filter(p => p.stok <= 3).map(p => [aman(p.nama), p.stok])
      .concat(data.bahan.filter(b => b.stok <= b.min).map(b => [aman(b.nama), b.stok]));
    return `<p>Penjualan hari ini: <b>${rp(hari)}</b><br>Jumlah produk: <b>${data.produk.length}</b><br>Jumlah bahan baku: <b>${data.bahan.length}</b><br>Total transaksi: <b>${data.jual.length}</b></p>
      <h4>Stok menipis</h4>` + tabel(['Nama', 'Sisa'], tipis);
  },
  Produk() {
    const admin = role === 'Admin';
    const p = data.produk[ubah] || {};
    const form = !admin ? '' : `<form onsubmit="simpanProduk(event)">
      ${input('nama', 'Nama produk', 'text', p.nama)}${input('kayu', 'Jenis kayu', 'text', p.kayu)}
      ${input('ukuran', 'Ukuran', 'text', p.ukuran)}${input('harga', 'Harga', 'number', p.harga)}
      ${input('stok', 'Stok', 'number', p.stok)}<button>Simpan produk</button></form>`;
    return form + tabel(['Nama', 'Kayu', 'Ukuran', 'Harga', 'Stok', 'Aksi'], data.produk.map((x, i) =>
      [aman(x.nama), aman(x.kayu), aman(x.ukuran), rp(x.harga), x.stok,
        admin ? `<button onclick="ubah=${i};bukaHalaman('Produk', true)">Ubah</button> <button onclick="hapusProduk(${i})">Hapus</button>` : '-']));
  },
  Persediaan() {
    return `<form onsubmit="tambahBahan(event)">${input('bNama', 'Nama bahan baku')}${input('bSatuan', 'Satuan ukuran')}
      ${input('bStok', 'Stok tersedia', 'number')}${input('bMin', 'Stok minimum', 'number')}<button>Simpan stok</button></form>` +
      tabel(['Bahan', 'Stok', 'Satuan', 'Status', 'Aksi'], data.bahan.map((b, i) =>
        [aman(b.nama), b.stok, aman(b.satuan), b.stok <= b.min ? '<b style="color:#b3362c">Menipis</b>' : 'Aman',
          `<button onclick="mutasi(${i},1)">+1</button> <button onclick="mutasi(${i},-1)">-1</button>`]));
  },
  Penjualan() {
    const total = keranjang.reduce((a, k) => a + k.harga * k.qty, 0);
    return `<form onsubmit="keKeranjang(event)"><label>Produk<select id="pilih">
      ${data.produk.map((p, i) => `<option value="${i}">${aman(p.nama)} - ${rp(p.harga)} (stok ${p.stok})</option>`).join('')}
      </select></label>${input('qty', 'Jumlah', 'number', 1)}<button>Masukkan keranjang</button></form>` +
      tabel(['Produk', 'Jumlah', 'Subtotal'], keranjang.map(k => [aman(k.nama), k.qty, rp(k.harga * k.qty)])) +
      `<p><b>Total: ${rp(total)}</b></p><form onsubmit="bayar(event)">
      ${input('pelanggan', 'Nama pelanggan')}${input('alamat', 'Alamat')}
      <label>Metode pembayaran<select onchange="$('kotakQris').hidden = this.value !== 'QRIS'">
        <option>Tunai</option>
        <option>QRIS</option>
      </select></label>
      <div id="kotakQris" hidden>${qrisContoh()}</div>
      <button>Simpan data</button></form>`;
  },
  Laporan() {
    const total = data.jual.reduce((a, j) => a + j.total, 0);
    return `<p><b>Total penjualan: ${rp(total)}</b></p>` +
      tabel(['Tanggal', 'Pelanggan', 'Barang', 'Total'], data.jual.map(j => [j.tgl, aman(j.pelanggan), aman(j.barang), rp(j.total)])) +
      '<h4>Rekap stok produk</h4>' + tabel(['Produk', 'Stok'], data.produk.map(p => [aman(p.nama), p.stok])) +
      '<button onclick="window.print()">Cetak laporan</button>';
  },
  Anggaran() {
    const rincian = [
      ['Manajemen proyek', 20000000],
      ['Analisis dan desain', 26000000],
      ['Pengembangan (FE + BE)', 82000000],
      ['Pengujian', 18000000],
      ['Infrastruktur', 24000000],
      ['Pelatihan dan penerapan', 10000000],
      ['Cadangan dan dokumentasi', 20000000]
    ];
    const total = rincian.reduce((a, r) => a + r[1], 0);
    return tabel(['Bagian', 'Biaya', '%'],
      rincian.map(r => [r[0], rp(r[1]), Math.round(r[1] / total * 100) + '%'])) +
      `<p><b>Total anggaran: ${rp(total)}</b></p>`;
  }
};

function bukaHalaman(nama, tetapUbah) {
  if (!tetapUbah) ubah = -1;
  $('judul').textContent = nama;
  isi.style.overflowX = 'auto';
  isi.innerHTML = halaman[nama]();
}

// ===== AKSI =====
function simpanProduk(e) {
  e.preventDefault();
  const p = P($('nama').value, $('kayu').value, $('ukuran').value, +$('harga').value, +$('stok').value);
  if (ubah < 0) data.produk.push(p); else data.produk[ubah] = p;
  keranjang = [];
  simpan(); bukaHalaman('Produk');
}
function hapusProduk(i) {
  if (!confirm('Hapus produk ini?')) return;
  data.produk.splice(i, 1);
  keranjang = [];
  simpan(); bukaHalaman('Produk');
}
function tambahBahan(e) {
  e.preventDefault();
  data.bahan.push(B($('bNama').value, $('bSatuan').value, +$('bStok').value, +$('bMin').value));
  simpan(); bukaHalaman('Persediaan');
}
function mutasi(i, n) {
  data.bahan[i].stok = Math.max(0, data.bahan[i].stok + n);
  simpan(); bukaHalaman('Persediaan');
}
function keKeranjang(e) {
  e.preventDefault();
  const i = +$('pilih').value, qty = +$('qty').value, p = data.produk[i];
  const sudah = keranjang.filter(k => k.i === i).reduce((a, k) => a + k.qty, 0);
  if (!p || !Number.isInteger(qty) || qty < 1 || qty + sudah > p.stok) return alert('Jumlah salah atau stok tidak cukup');
  keranjang.push({ i, nama: p.nama, harga: p.harga, qty });
  bukaHalaman('Penjualan');
}
function bayar(e) {
  e.preventDefault();
  if (!keranjang.length) return alert('Keranjang masih kosong');
  keranjang.forEach(k => data.produk[k.i].stok -= k.qty);
  const total = keranjang.reduce((a, k) => a + k.harga * k.qty, 0);
  data.jual.push({ tgl: hariIni(), pelanggan: $('pelanggan').value,
    barang: keranjang.map(k => k.nama + ' x' + k.qty).join(', '), total });
  keranjang = [];
  simpan(); bukaHalaman('Penjualan');
  alert('Data tersimpan. Total ' + rp(total));
}

// ===== LOGIN =====
$('formLogin').addEventListener('submit', function (e) {
  e.preventDefault();
  if ($('sandi').value !== '123') return alert('Kata sandi salah');
  role = $('role').value;
  $('sapaan').textContent = 'Selamat datang, ' + role;
  $('menu').innerHTML = '';
  aksesMenu[role].forEach(function (nama) {
    const tombol = document.createElement('button');
    tombol.textContent = nama;
    tombol.onclick = () => bukaHalaman(nama);
    $('menu').appendChild(tombol);
  });
  bukaHalaman('Beranda');
  $('login').hidden = true;
  $('beranda').hidden = false;
});

$('keluar').addEventListener('click', function () {
  $('formLogin').reset();
  keranjang = [];
  $('beranda').hidden = true;
  $('login').hidden = false;
});