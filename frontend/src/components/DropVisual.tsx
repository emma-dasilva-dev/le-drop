import { useState } from 'react';

export function DropVisual({ open }: { open: boolean }) {
  const [failed, setFailed] = useState(false);
  const curtainStyle = { backgroundImage: `url("${import.meta.env.BASE_URL}assets/drop-bg.webp")` };

  return (
    <div className={`visual${open ? ' visual--open' : ''}`}>
      <div className="side-arch side-arch--left" aria-hidden="true" />
      <div className="side-arch side-arch--right" aria-hidden="true" />
      <div className="artwork">
        <div className="reward-art" aria-hidden={!open}>
          <div className="reward-ticket">
            <span className="ticket-kicker">LE DROP · LA SURPRISE</span>
            <svg className="ticket-illustration" viewBox="0 0 100 112" fill="none" aria-hidden="true">
              <path d="M51 29L66 6L78 9" stroke="#943c55" strokeWidth="5" strokeLinecap="round" />
              <path d="M21 35H79L72 94Q71 101 64 101H36Q29 101 28 94Z" fill="#e2b99e" stroke="#6b3e39" strokeWidth="1.5" />
              <path d="M26 49C39 45 55 55 76 48L70 94Q69 99 64 99H36Q31 99 30 94Z" fill="#bb7960" />
              <rect x="17" y="29" width="66" height="10" rx="5" fill="#faf4ea" stroke="#6b3e39" strokeWidth="1.5" />
              {[ [39,84], [54,89], [64,77], [45,72], [57,64], [36,60] ].map(([cx,cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="4.7" fill="#553536" />
              ))}
              <path d="M30 43L34 66" stroke="#fff" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <strong>Un bubble tea<br />offert.</strong>
            <div className="ticket-footer"><span>Offre fictive</span><span>PAE · DÉMO</span></div>
          </div>
        </div>
        <div className="reveal-curtain" aria-hidden="true">
          <span style={curtainStyle} /><span style={curtainStyle} />
        </div>
        <div className="artwork-closed" aria-hidden={open}>
          {failed ? <div className="asset-error">Visuel indisponible.<br />Ajoute public/assets/drop-realistic.webp.</div> :
            <img src={`${import.meta.env.BASE_URL}assets/drop-realistic.webp`} alt="Cadenas en verre, chrome et orange devant un rideau rose" width="960" height="1200" fetchPriority="high" onError={() => setFailed(true)} />}
        </div>
      </div>
    </div>
  );
}
