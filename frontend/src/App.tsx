import { useState } from 'react';
import { ArrowLeft, Share, Check, Copy, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Countdown } from './components/Countdown';
import { DropVisual } from './components/DropVisual';
import { DoorsSheet } from './components/DoorsSheet';
import { useClock } from './hooks/useClock';
import { useDropSound } from './hooks/useDropSound';
import { CAMPAIGN_START, DEMO_SECONDS, REWARD_CODE, dateLabel, getDrop, remainingSeconds } from './lib/drop';

const demo = new URLSearchParams(window.location.search).get('demo') === '1';

async function copyText(text: string) {
  if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
  await navigator.clipboard.writeText(text);
}

export default function App() {
  const now = useClock();
  const [demoTarget, setDemoTarget] = useState(() => Date.now() + DEMO_SECONDS * 1000);
  const [doorsVisible, setDoorsVisible] = useState(false);
  const [reminderFor, setReminderFor] = useState<number | null>(null);
  const [claimedFor, setClaimedFor] = useState<number | null>(null);
  const [copiedFor, setCopiedFor] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const actual = getDrop(now);
  const drop = demo ? { day: CAMPAIGN_START, number: 1, opensAt: demoTarget } : actual;
  const seconds = remainingSeconds(drop.opensAt, now);
  const open = seconds === 0;
  const sound = useDropSound(seconds, drop.opensAt);
  const subscribed = reminderFor === drop.opensAt;
  const claimed = claimedFor === drop.opensAt;
  const copied = copiedFor === drop.opensAt;
  const date = dateLabel(drop.day);

  function resetDemo() {
    setDemoTarget(Date.now() + DEMO_SECONDS * 1000);
    setReminderFor(null); setClaimedFor(null); setCopiedFor(null); setMessage('Démo relancée.');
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
    if (!open) return;
    if (!claimed) {
      setClaimedFor(drop.opensAt);
      setMessage('Ton code de démonstration est prêt.');
      return;
    }
    try { await copyText(REWARD_CODE); setCopiedFor(drop.opensAt); setMessage('Code de démonstration copié.'); sound.confirm(); }
    catch { setMessage(`Code à copier manuellement : ${REWARD_CODE}`); }
  }

  return (
    <main className={`drop-page${seconds > 0 && seconds <= 10 ? ' drop-page--imminent' : ''}`}>
      <header className="drop-header">
        <button type="button" className="icon-button" aria-label="Retour aux portes" aria-haspopup="dialog" onClick={() => setDoorsVisible(true)}><ArrowLeft size={23} strokeWidth={1.7} /></button>
        <div className="header-copy">
          <h1>{`Le Drop, jour ${drop.number}`}</h1>
          <p>{date}</p>
        </div>
        <button type="button" className="icon-button" aria-label="Partager le Drop" onClick={shareDrop}><Share size={23} strokeWidth={1.6} /></button>
      </header>
      <DropVisual open={open} />
      <section className={`drop-details${open ? ' drop-details--open' : ''}`} aria-label="Informations sur le Drop">
            <p className="opening-label" aria-live="polite">{open ? 'Disponible maintenant' : 'Ouvre à midi'}</p>
            <Countdown seconds={seconds} />
            <div className="drop-description">
              <h2>{open ? 'Un bubble tea offert !' : '« Ça se boit, et ça se mâche. »'}</h2>
              <p>{open ? 'Le secret du jour est révélé. À toi de jouer.' : 'Rush : les plus rapides repartent avec un code.'}</p>
            </div>
            {open ? (
              <div className="claim-area">
                {claimed && <div className="reward-code"><span>Code de démonstration</span><strong>{REWARD_CODE}</strong></div>}
                <button type="button" className="primary-button" onClick={claim}>{!claimed ? 'Récupérer mon code' : copied ? <><Check size={19} /> Code copié</> : <><Copy size={19} /> Copier mon code</>}</button>
                <p className="reward-disclaimer">Offre fictive · démonstration frontend</p>
              </div>
            ) : (
              <button type="button" className="primary-button" aria-pressed={subscribed} onClick={() => {setReminderFor(subscribed ? null : drop.opensAt); setMessage(subscribed ? 'Rappel désactivé.' : 'Rappel activé sur cette page. Garde-la ouverte jusqu’à midi.');}}>{subscribed ? <><Check size={19} /> Rappel activé</> : 'Me prévenir'}</button>
            )}
            <div className="secondary-actions" role="group" aria-label="Autres actions">
              <button type="button" onClick={shareDrop}>Partager</button>
              <button type="button" aria-haspopup="dialog" onClick={() => setDoorsVisible(true)}>Les 21 portes</button>
            </div>
            <p className="feedback" role="status">{open && subscribed && message.startsWith('Rappel activé') ? 'Le Drop est ouvert ! Tu peux découvrir la surprise.' : message}</p>
        <div className="sound-control">
          <button type="button" className="sound-toggle" aria-pressed={sound.status === 'on'} onClick={sound.toggle}>
            {sound.status === 'on' ? <Volume2 size={16} strokeWidth={1.7} /> : <VolumeX size={16} strokeWidth={1.7} />}
            {sound.status === 'on' ? 'Son activé' : sound.status === 'loading' ? 'Chargement du son…' : sound.status === 'error' ? 'Réessayer le son' : 'Activer le son'}
          </button>
          {sound.status === 'error' && <p role="status">Le son est indisponible. Le Drop reste accessible.</p>}
        </div>
      </section>
      {demo && <aside className="demo-tools" aria-label="Outils de démonstration">
        <span>Mode démo · 35 secondes · code fictif</span>
        <button type="button" onClick={() => {setDemoTarget(Date.now()); setClaimedFor(null); setCopiedFor(null); setMessage('');}}>Simuler midi</button>
        <button type="button" onClick={resetDemo}><RotateCcw size={14} /> Relancer</button>
        <a href={window.location.pathname}>Mode normal</a>
      </aside>}
      <DoorsSheet visible={doorsVisible} currentDay={drop.day} dropOpen={open} onDismiss={() => setDoorsVisible(false)} />
    </main>
  );
}
