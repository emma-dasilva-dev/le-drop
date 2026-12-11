import { useState } from 'react';
import { Gift } from 'lucide-react';

export function DropVisual({ open }: { open: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`visual${open ? ' visual--open' : ''}`}>
      <div className="side-arch side-arch--left" aria-hidden="true" />
      <div className="side-arch side-arch--right" aria-hidden="true" />
      <div className="artwork">
        <div className="reward-art" aria-hidden={!open}>
          <div className="reward-orbit" aria-hidden="true"><Gift size={66} strokeWidth={1.25} /></div>
          <span className="reward-eyebrow">LA SURPRISE DU JOUR</span>
          <strong>Le Drop<br />est ouvert.</strong>
          <span>À toi de jouer.</span>
        </div>
        <div className="artwork-closed" aria-hidden={open}>
          {failed ? <div className="asset-error">Visuel indisponible.<br />Ajoute public/assets/drop-realistic.webp.</div> :
            <img src={`${import.meta.env.BASE_URL}assets/drop-realistic.webp`} alt="Cadenas en verre, chrome et orange devant un rideau rose" width="960" height="1200" fetchPriority="high" onError={() => setFailed(true)} />}
        </div>
      </div>
    </div>
  );
}
