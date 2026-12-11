import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Share, Check, Copy, RotateCcw } from 'lucide-react';
import { Countdown } from './components/Countdown';
import { DropVisual } from './components/DropVisual';
import { useClock } from './hooks/useClock';
import { CAMPAIGN_START, DEMO_SECONDS, REWARD_CODE, dateLabel, getDrop, remainingSeconds } from './lib/drop';

const demo = new URLSearchParams(window.location.search).get('demo') === '1';

async function copyText(text: string) {
  if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
  await navigator.clipboard.writeText(text);
}

export default function App() {
  const now = useClock();
  const [demoTarget, setDemoTarget] = useState(() => Date.now() + DEMO_SECONDS * 1000);
  const [listView, setListView] = useState(false);
  const [reminderFor, setReminderFor] = useState<number | null>(null);
  const [copiedFor, setCopiedFor] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const initial = useRef(true);
  const actual = getDrop(now);
  const drop = demo ? { day: CAMPAIGN_START, number: 1, opensAt: demoTarget } : actual;
  const seconds = remainingSeconds(drop.opensAt, now);
  const open = seconds === 0;
  const subscribed = reminderFor === drop.opensAt;
  const copied = copiedFor === drop.opensAt;
  const date = dateLabel(drop.day);

  useEffect(() => {
    if (initial.current) { initial.current = false; return; }
    headingRef.current?.focus();
  }, [listView]);

  function resetDemo() {
    setDemoTarget(Date.now() + DEMO_SECONDS * 1000);
    setReminderFor(null); setCopiedFor(null); setMessage('Démo relancée.');
  }
  async function shareDrop() {
    const url = new URL(window.location.href);
    url.searchParams.delete('demo');
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Le Drop', text: `Le Drop, jour ${drop.number}`, url: url.href });
      } else {
        await copyText(url.href);
        setMessage('Lien copié.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setMessage(`Lien à partager : ${url.href}`);
    }
  }
  async function claim() {
    try { await copyText(REWARD_CODE); setCopiedFor(drop.opensAt); setMessage('Code de démonstration copié.'); }
    catch { setMessage(`Code à copier manuellement : ${REWARD_CODE}`); }
  }

  return (
    <main className="drop-page">
      <header className="drop-header">
        {listView ? <span className="header-spacer" /> : <button type="button" className="icon-button" aria-label="Retour aux portes" onClick={() => {setListView(true); setMessage('');}}><ArrowLeft size={23} strokeWidth={1.7} /></button>}
        <div className="header-copy">
          <h1 tabIndex={-1} ref={headingRef}>{listView ? 'Les 21 portes' : `Le Drop, jour ${drop.number}`}</h1>
          <p>{listView ? 'Une surprise chaque jour à midi' : date}</p>
        </div>
        <button type="button" className="icon-button" aria-label="Partager le Drop" onClick={shareDrop}><Share size={23} strokeWidth={1.6} /></button>
      </header>
      {listView ? (
        <section className="overview" aria-label="Porte du jour">
          <button className="overview-card" onClick={() => {setListView(false); setMessage('');}}>
            <span className="overview-image"><img src={`${import.meta.env.BASE_URL}assets/drop-realistic.webp`} alt="" /></span>
            <span><strong>Le Drop, jour {drop.number}</strong><small>{date}</small><small>{open ? 'Disponible' : 'Ouvre à midi'}</small></span>
          </button>
        </section>
      ) : (
        <>
          <DropVisual open={open} />
          <section className="drop-details" aria-label="Informations sur le Drop">
            <p className="opening-label" aria-live="polite">{open ? 'Disponible maintenant' : 'Ouvre à midi'}</p>
            <Countdown seconds={seconds} />
            <div className="drop-description">
              <h2>{open ? '« La surprise est à toi. »' : '« Ça se boit, et ça se mâche. »'}</h2>
              <p>{open ? 'Récupère ton code de démonstration.' : 'Rush : les plus rapides repartent avec un code.'}</p>
            </div>
            {open ? (
              <div className="claim-area">
                <div className="reward-code"><span>Code de démonstration</span><strong>{REWARD_CODE}</strong></div>
                <button type="button" className="primary-button" onClick={claim}>{copied ? <><Check size={19} /> Code copié</> : <><Copy size={19} /> Récupérer mon code</>}</button>
              </div>
            ) : (
              <button type="button" className="primary-button" aria-pressed={subscribed} onClick={() => {setReminderFor(subscribed ? null : drop.opensAt); setMessage(subscribed ? 'Rappel désactivé.' : 'Rappel activé sur cette page. Garde-la ouverte jusqu’à midi.');}}>{subscribed ? <><Check size={19} /> Rappel activé</> : 'Me prévenir'}</button>
            )}
            <div className="secondary-actions" role="group" aria-label="Autres actions">
              <button type="button" onClick={shareDrop}>Partager</button>
              <button type="button" onClick={() => {setListView(true); setMessage('');}}>Les 21 portes</button>
            </div>
            <p className="feedback" role="status">{open && subscribed && message.startsWith('Rappel activé') ? 'Le Drop est ouvert ! Tu peux découvrir la surprise.' : message}</p>
          </section>
        </>
      )}
      {listView && <p className="feedback" role="status">{message}</p>}
      {demo && <aside className="demo-tools" aria-label="Outils de démonstration">
        <span>Mode démo · 35 secondes · code fictif</span>
        <button type="button" onClick={() => {setDemoTarget(Date.now()); setCopiedFor(null); setMessage('');}}>Simuler midi</button>
        <button type="button" onClick={resetDemo}><RotateCcw size={14} /> Relancer</button>
        <a href={window.location.pathname}>Mode normal</a>
      </aside>}
    </main>
  );
}
