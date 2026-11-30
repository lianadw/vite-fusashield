import { dash, level, photoUrl } from '../lib';
import { Icon } from '../icons.jsx';
import { cap, hideBroken } from './utils.js';

/* ---------- Riwayat ---------- */
export function Riwayat({ hist }) {
  const rows = [...hist].reverse();
  const heads = ['Waktu', 'Foto', 'Hasil CNN', 'Skor', 'Suhu', 'RH udara', 'Tanah', 'Dosis', 'Durasi', 'Pompa', 'Level', 'Status'];
  return (
    <div className="card nopad">
      <div className="card-h pad"><h3>Riwayat keputusan fuzzy</h3><span className="muted">{rows.length} catatan terakhir, terbaru di atas</span></div>
      <div className="scroll">
        <table>
          <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={heads.length}><div className="empty"><Icon n="history" size={26} /><span>Belum ada catatan. Riwayat terisi setelah fuzzy menghasilkan keputusan pertama.</span></div></td></tr>}
            {rows.map((h) => {
              const lv = level(h); const u = photoUrl(h.foto_sumber);
              return (
                <tr key={h.k}>
                  <td>{dash(h.last_updated)}</td>
                  <td>{u ? <img className="thumb" src={u} alt="" loading="lazy" onError={hideBroken} /> : <span className="muted">–</span>}</td>
                  <td>{dash(h.cnn_label)}{h.cnn_confidence != null && <span className="muted"> {h.cnn_confidence}%</span>}</td>
                  <td>{dash(h.cnn_symptom_score)}</td>
                  <td>{dash(h.input_suhu)}</td>
                  <td>{dash(h.input_kelembapan_udara)}</td>
                  <td>{dash(h.input_kelembapan)}</td>
                  <td>{h.dosis_ml ?? 0} ml <span className="muted">(rek. {dash(h.dosis_rekomendasi_ml)})</span></td>
                  <td>{h.durasi_pompa_detik ?? 0} dtk</td>
                  <td><span className={'dot-s ' + (h.pump_command === 'ON' ? 'on' : '')}>{h.pump_command === 'ON' ? 'ON' : 'OFF'}</span></td>
                  <td><span className={`pill lv-${lv}`}>{cap(lv)}</span></td>
                  <td className="muted">{dash(h.status_mitigasi)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
