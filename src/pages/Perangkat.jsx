import { CFG, dash } from '../lib';
import { Icon } from '../icons.jsx';

/* ---------- Perangkat ---------- */
function KV({ title, icon, rows }) {
  return (
    <div className="card">
      <div className="card-h"><h3><Icon n={icon} size={18} /> {title}</h3></div>
      <dl className="kv">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{dash(v)}</dd></div>)}</dl>
    </div>
  );
}

export function Perangkat({ mon, live }) {
  if (!live) {
    return (
      <div className="card">
        <div className="empty" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <Icon n="chip" size={48} />
          <h3 style={{ fontSize: '1.25rem', marginTop: '1rem', color: 'var(--ink)' }}>Perangkat IoT Sedang Tidak Aktif</h3>
          <p style={{ maxWidth: '520px', margin: '0.4rem auto 0', color: 'var(--mute)', lineHeight: '1.5' }}>
            ESP32 belum mengirimkan telemetri aktif pada node <code>monitoring/{CFG.device}</code>.
            Data konfigurasi perangkat dan sensor akan tampil otomatis setelah ESP32 hidup dan aktif mengirim data sensor.
          </p>
        </div>
      </div>
    );
  }

  const f = mon?.fuzzy_output || {}, S = f.sumber_sensor || {}, A = mon?.ack || {}, C = mon?.command || {};
  return (
    <div className="grid2">
      <KV title="Sensor dan keputusan" icon="chip" rows={[
        ['Mode keputusan', f.mode_keputusan],
        ['Status IoT', f.status_iot],
        ['Sumber suhu, RH, tanah', [S.temperature, S.humidity, S.soil_moisture].filter(Boolean).map(dash).join(' / ') || null],
        ['Sensor tanah valid', mon?.soil_valid != null ? (mon.soil_valid ? 'Ya' : 'Tidak') : null],
        ['Nilai mentah tanah', mon?.soil_raw],
        ['Uptime perangkat', mon?.uptime_ms ? Math.round(mon.uptime_ms / 60000) + ' menit' : null],
        ['Update fuzzy terakhir', f.last_updated],
      ]} />
      <KV title="Pompa dan perintah" icon="bolt" rows={[
        ['Pompa terakhir menyala', mon?.last_pump_epoch ? new Date(mon.last_pump_epoch * 1000).toLocaleString('id-ID') : null],
        ['Perintah terakhir', C.dosis_ml != null ? `${C.dosis_ml} ml, ${C.durasi_detik} dtk` : null],
        ['Konfirmasi perangkat (ACK)', A.status ? `${A.status} (${((A.durasi_aktual_ms || 0) / 1000).toFixed(1)} dtk)` : null],
        ['Status pompa sekarang', mon?.pump_status],
      ]} />
    </div>
  );
}
