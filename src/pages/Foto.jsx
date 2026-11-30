import { useEffect, useState } from 'react';
import { dash, level, photoUrl } from '../lib';
import { Icon } from '../icons.jsx';
import { cap, daunSehat, fotoKey, hideBroken, keyakinan, namaHasil } from './utils.js';
import '../upload.css';

/* ---------- Unggah foto ---------- */
const MAX_PILIH = 15 * 1024 * 1024; // batas file asli, sebelum dikecilkan
const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Kecilkan ke maksimal 1024 px dan jadikan JPEG (sama seperti yang dilakukan API mobile)
async function keJpeg(file, sisi = 1024) {
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch { throw new Error('Gambar tidak bisa dibaca. Coba pakai format JPG atau PNG.'); }
  const skala = Math.min(1, sisi / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * skala);
  c.height = Math.round(bmp.height * skala);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return new Promise((ok, gagal) =>
    c.toBlob((b) => (b ? ok(b) : gagal(new Error('Gagal memproses gambar'))), 'image/jpeg', 0.88));
}

export function Foto({ hist = [], pending, pendErr, latest, predictionHistory }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const pilih = (f) => {
    setMsg(null);
    if (!f) return;
    if (!f.type.startsWith('image/')) return setMsg({ ok: false, text: 'File harus berupa gambar (JPG, PNG, atau WEBP).' });
    if (f.size > MAX_PILIH) return setMsg({ ok: false, text: 'Foto terlalu besar, maksimal 15 MB.' });
    setFile(f);
  };

  const kirim = async () => {
    if (!file || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const blob = await keJpeg(file);
      const r = await fetch(`${API}/api/upload`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.detail || `Unggahan gagal (${r.status})`);
      setFile(null);
      setMsg({ ok: true, text: 'Foto terkirim. Lihat hasil di ' });
    } catch (e) {
      setMsg({ ok: false, text: e.message || 'Unggahan gagal' });
    } finally {
      setBusy(false);
    }
  };

  const rows = Object.entries(pending || {})
    .map(([k, v]) => ({ k, ...v }))
    .filter((p) => p.path)
    .sort((a, b) => (b.uploaded_at || 0) - (a.uploaded_at || 0));

  return (
    <div className="up-grid">
      <div className="card">
        <div className="card-h"><h3><Icon n="image" size={18} /> Unggah foto daun</h3><span className="muted">JPG, PNG, atau WEBP</span></div>

        {file ? (
          <>
            <div className="up-prev">{preview && <img src={preview} alt="Pratinjau foto daun" />}</div>
            <div className="up-name">{file.name}</div>
          </>
        ) : (
          <label className={'dz' + (drag ? ' drag' : '')}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pilih(e.dataTransfer.files[0]); }}>
            <Icon n="camera" size={34} />
            <b>Pilih foto atau seret ke sini</b>
            <small>Foto akan dikecilkan otomatis sebelum dikirim</small>
            <input type="file" accept="image/*" onChange={(e) => { pilih(e.target.files[0]); e.target.value = ''; }} />
          </label>
        )}

        {msg && (
          <div className={'notice up-msg ' + (msg.ok ? 'good' : 'bad')}>
            <Icon n={msg.ok ? 'check' : 'alert'} size={18} />
              <span>{msg.text}{msg.ok && <><a href="#riwayat">Riwayat fuzzy</a> dan <a href="#result">Result klasifikasi</a>.</>}</span>
          </div>
        )}

        {file && (
          <div className="up-actions">
            <button className="btn" onClick={kirim} disabled={busy}>{busy ? 'Mengunggah...' : 'Unggah dan nilai'}</button>
            <button className="btn ghost" onClick={() => { setFile(null); setMsg(null); }} disabled={busy}>Ganti foto</button>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-h"><h3>Unggahan terakhir</h3><span className="muted">Hasil lengkap ada di Riwayat fuzzy dan Result</span></div>
        {pendErr && <div className="notice warn up-msg"><Icon n="alert" size={18} /><span>Daftar unggahan tidak bisa dibaca: {pendErr}. Periksa Rules untuk pending_photos.</span></div>}
        {rows.length === 0 ? (
          <div className="empty small"><Icon n="history" size={22} /><span>Belum ada foto yang diunggah.</span></div>
        ) : (
          <ul className="up-list">
            {rows.map((p) => {
              const pKey = fotoKey(p.path);
              const h = hist.find((x) => fotoKey(x.foto_sumber) === pKey);

              // Cek juga ke predictions (hasil klasifikasi PCV/CNN) jika tidak ada di history_log
              let pred = null;
              if (!h) {
                const allPreds = Object.values(predictionHistory || {});
                if (latest) allPreds.push(latest);
                pred = allPreds.find((r) => fotoKey(r.image_path) === pKey);
              }

              let cnnText = 'Menunggu penilaian';
              let badgePill = 'Menunggu';
              let pillCls = 'lv-none';

              if (h) {
                const lv = level(h);
                cnnText = `${dash(h.cnn_label)}${h.cnn_confidence != null ? ` ${h.cnn_confidence}%` : ''}`;
                badgePill = lv ? cap(lv) : 'Dinilai';
                pillCls = lv ? `lv-${lv}` : 'lv-none';
              } else if (pred) {
                const pct = keyakinan(pred.confidence);
                cnnText = `${namaHasil(pred.prediction)}${pct != null ? ` ${pct.toFixed(1)}%` : ''}`;
                const sehat = daunSehat(pred.prediction);
                badgePill = sehat ? 'Aman' : 'Terdeteksi';
                pillCls = sehat ? 'lv-aman' : 'lv-waspada';
              }

              return (
                <li className="up-item" key={p.k}>
                  <img className="thumb" src={photoUrl(p.path)} alt="" loading="lazy" onError={hideBroken} />
                  <div className="up-info">
                    <b>{p.uploaded_at ? new Date(p.uploaded_at * 1000).toLocaleString('id-ID') : '–'}</b>
                    <span className="muted">{cnnText}</span>
                  </div>
                  <span className={`pill ${pillCls}`}>{badgePill}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
