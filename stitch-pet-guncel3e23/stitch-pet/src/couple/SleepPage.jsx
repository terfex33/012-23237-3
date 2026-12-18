import { useState } from 'react';
import { COUPLE } from '../config.js';
import { useCouple } from './store.js';
import { petActions } from '../pet/petStore.js';

const hhmm = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

function Moon() { return <svg viewBox="0 0 24 24" className="pcard__ico" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="currentColor" /></svg>; }
function Sun() { return <svg viewBox="0 0 24 24" className="pcard__ico" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 2v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />)}</svg>; }

export default function SleepPage() {
  const c = useCouple();
  const [msg, setMsg] = useState('');
  const [perm, setPerm] = useState(() => (typeof Notification === 'undefined' ? 'yok' : Notification.permission));
  const both = c.people.her.asleep && c.people.him.asleep;
  const me = c.who ? c.people[c.who] : null;
  const send = (asleep) => { if (c.setAsleep(asleep, msg)) { if (asleep) petActions.sleep(); setMsg(''); } };

  return (
    <section className={`page page--wide night${both ? ' night--both' : ''}`}>
      <h2 className="script">İyi geceler</h2>
      <p className="lead">Uyumadan önce buraya dokun, diğerine haber gitsin. Stitch de seninle yatar.</p>

      {!c.who ? (
        <div className="card who">
          <h3>Bu cihazda kimsin?</h3>
          <div className="row">{Object.values(COUPLE).map((p) => <button key={p.id} className="btn btn--pink" onClick={() => c.choose(p.id)}>{p.name}</button>)}</div>
        </div>
      ) : (
        <>
          <div className="pcards">
            {Object.values(COUPLE).map((p) => {
              const st = c.people[p.id];
              return (
                <article key={p.id} className={`pcard${st.asleep ? ' asleep' : ''}${p.id === c.who ? ' mine' : ''}`}>
                  {st.asleep ? <Moon /> : <Sun />}
                  <h3>{p.name}{p.id === c.who ? ' (sen)' : ''}</h3>
                  <p>{st.at ? (st.asleep ? `${hhmm(st.at)}'den beri uyuyor` : `${hhmm(st.at)}'de uyandı`) : 'Henüz bir şey yok'}</p>
                  {st.msg && <q>{st.msg}</q>}
                </article>
              );
            })}
          </div>
          {both && <p className="night__both">İkiniz de uyuyorsunuz. Tatlı rüyalar ✦</p>}
          <div className="card send">
            <input value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={80} placeholder="İstersen kısa bir mesaj bırak" aria-label="Mesaj" />
            {me?.asleep
              ? <button className="btn btn--pink" onClick={() => send(false)}>Günaydın, uyandım</button>
              : <button className="btn btn--pink" onClick={() => send(true)}>İyi geceler, uyuyorum</button>}
          </div>
          <p className="muted">Bu cihazda: <b>{COUPLE[c.who].name}</b>. <button className="link" onClick={() => c.choose(null)}>Değiştir</button></p>
        </>
      )}

      <div className="card info">
        <p className="muted">
          {c.mode === 'cloud' && 'Bağlandı: iki cihaz arasında anında haber gider.'}
          {c.mode === 'connecting' && 'Bağlanıyor...'}
          {c.mode === 'local' && 'Demo modu: bulut bağlantısı kurulmadı, haber sadece bu tarayıcıda görünür. Kurulum README\'de.'}
          {c.mode === 'error' && 'Bağlantı kurulamadı. Ayarları ve internetini kontrol et.'}
        </p>
        <p className="muted">Bildirim sadece site açıkken (bir sekmede) görünür.</p>
        {perm === 'default' && <button className="btn btn--ghost btn--sm" onClick={async () => setPerm(await c.askNotifications())}>Tarayıcı bildirimlerini aç</button>}
      </div>
    </section>
  );
}
