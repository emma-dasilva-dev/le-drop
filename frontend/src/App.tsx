import { useState } from 'react';
import { ArrowLeft, Share, Check, Copy, RotateCcw } from 'lucide-react';
import { Countdown } from './components/Countdown';
import { DropVisual } from './components/DropVisual';
import { DoorsSheet } from './components/DoorsSheet';
import { useClock } from './hooks/useClock';
import { CAMPAIGN_START, DEMO_SECONDS, calendarReminder, campaignEnded, dateLabel, getDrop, getReward, remainingSeconds } from './lib/drop';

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
  const [feedback, setFeedback] = useState<{ target: number; text: string } | null>(null);
  const actual = getDrop(now);
  const drop = demo ? { day: CAMPAIGN_START, number: 1, opensAt: demoTarget } : actual;
  const remaining = remainingSeconds(drop.opensAt, now);
  const seconds = demo ? Math.min(DEMO_SECONDS, remaining) : remaining;
  const ended = !demo && campaignEnded(now);
  const open = !ended && seconds === 0;
  const reward = getReward(drop.day, demo);
  const message = feedback?.target === drop.opensAt ? feedback.text : '';
  const setMessage = (text: string) => setFeedback({ target: drop.opensAt, text });
  const subscribed = !ended && reminderFor === drop.opensAt;
  const claimed = claimedFor === drop.opensAt;
  const copied = copiedFor === drop.opensAt;
  const date = dateLabel(drop.day);

  function resetDemo() {
    const target = Date.now() + DEMO_SECONDS * 1000;
    setDemoTarget(target);
    setReminderFor(null); setClaimedFor(null); setCopiedFor(null);
    setFeedback({ target, text: 'Démo relancée.' });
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
    try { await copyText(reward.code); setCopiedFor(drop.opensAt); setMessage('Code de démonstration copié.'); }
    catch { setMessage(`Code à copier manuellement : ${reward.code}`); }
  }

  function downloadReminder() {
    if (demo || ended || open) return;
    const file = new Blob([calendarReminder(drop.opensAt, Date.now())], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'le-drop.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Ouvre le fichier dans ton calendrier pour enregistrer le rappel.');
  }

  return (
    <main className={`drop-page${seconds > 0 && seconds <= 10 ? ' drop-page--imminent' : ''}`}>
      <header className="drop-header">
        <button type="button" className="icon-button" aria-label="Retour aux portes" aria-haspopup="dialog" onClick={() => setDoorsVisible(true)}><ArrowLeft size={23} strokeWidth={1.7} /></button>
        <div className="header-copy">
          <h1>{ended ? 'Le Drop' : `Le Drop, jour ${drop.number}`}</h1>
          <p>{ended ? 'Du 11 au 31 décembre' : date}</p>
        </div>
        <button type="button" className="icon-button" aria-label="Partager le Drop" onClick={shareDrop}><Share size={23} strokeWidth={1.6} /></button>
      </header>
      <DropVisual open={open} detail={reward.detail} />
      <section className={`drop-details${open ? ' drop-details--open' : ''}`} aria-label="Informations sur le Drop">
            <p className="opening-label" aria-live="polite">{ended ? 'Campagne terminée' : open ? 'Disponible maintenant' : 'Ouvre à midi'}</p>
            {!ended && <Countdown seconds={seconds} />}
            <div className="drop-description">
              <h2>{ended ? 'Les 21 portes sont fermées.' : open ? `${reward.title} !` : '« Ça se boit, et ça se mâche. »'}</h2>
              <p>{ended ? 'Merci d’avoir participé au Drop.' : open ? 'Le secret du jour est révélé. À toi de jouer.' : 'Rush : les plus rapides repartent avec un code.'}</p>
            </div>
            {ended ? null : open ? (
              <div className="claim-area">
                {claimed && <div className="reward-code"><span>Code de démonstration</span><strong>{reward.code}</strong></div>}
                <button type="button" className="primary-button" onClick={claim}>{!claimed ? 'Récupérer mon code' : copied ? <><Check size={19} /> Code copié</> : <><Copy size={19} /> Copier mon code</>}</button>
                <p className="reward-disclaimer">Offre fictive · démonstration frontend</p>
              </div>
            ) : (
              <button type="button" className="primary-button" aria-pressed={subscribed} onClick={() => {setReminderFor(subscribed ? null : drop.opensAt); setMessage(subscribed ? 'Rappel désactivé.' : 'Rappel activé sur cette page. Garde-la ouverte jusqu’à midi.');}}>{subscribed ? <><Check size={19} /> Rappel activé</> : 'Me prévenir'}</button>
            )}
            {!demo && !ended && !open && subscribed && (
              <button type="button" className="calendar-reminder" onClick={downloadReminder}>Ajouter au calendrier</button>
            )}
            <div className="secondary-actions" role="group" aria-label="Autres actions">
              <button type="button" onClick={shareDrop}>Partager</button>
              <button type="button" aria-haspopup="dialog" onClick={() => setDoorsVisible(true)}>Les 21 portes</button>
            </div>
            <p className="feedback" role="status">{open && subscribed && message.startsWith('Rappel activé') ? 'Le Drop est ouvert ! Tu peux découvrir la surprise.' : message}</p>
      </section>
      {demo && <aside className="demo-tools" aria-label="Outils de démonstration">
        <span>Mode démo · {DEMO_SECONDS} secondes · code fictif</span>
        <button type="button" onClick={() => {setDemoTarget(Date.now()); setReminderFor(null); setClaimedFor(null); setCopiedFor(null); setFeedback(null);}}>Simuler midi</button>
        <button type="button" onClick={resetDemo}><RotateCcw size={14} /> Relancer</button>
        <a href={window.location.pathname}>Mode normal</a>
      </aside>}
      <DoorsSheet visible={doorsVisible} currentDay={drop.day} dropOpen={open} ended={ended} onDismiss={() => setDoorsVisible(false)} />
    </main>
  );
}
