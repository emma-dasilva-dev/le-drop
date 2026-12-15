import { useState, type CSSProperties } from 'react';
import type { getReward } from '../lib/drop';
import { RewardArtwork } from './RewardArtwork';

const PLEAT_COUNT = 6;

// Widths and travel are expressed in original pleat widths, outer edge first.
// Adjacent edges share the same position at every keyframe. Interpolating
// with a common easing curve keeps the curtain continuous as it gathers.
const GATHER_STAGES = [
  { widths: [1, 1, .99, .96, .91, .79], shift: 0 },
  { widths: [.98, .91, .78, .64, .49, .35], shift: .12 },
  { widths: [.72, .62, .50, .40, .30, .24], shift: .45 },
  { widths: [.42, .38, .32, .28, .24, .20], shift: 2.1 },
];

function getPleatStyle(side: 'left' | 'right', index: number): CSSProperties {
  const direction = side === 'left' ? -1 : 1;
  const textureIndex = side === 'left' ? index : PLEAT_COUNT * 2 - 1 - index;
  const style: Record<string, string | number> = {
    backgroundImage: `url("${import.meta.env.BASE_URL}assets/drop-bg.webp")`,
    '--pleat-offset': `${index * 100 / PLEAT_COUNT}%`,
    '--texture-offset': `${textureIndex * 100 / (PLEAT_COUNT * 2 - 1)}%`,
    '--fold-light-delay': `${(PLEAT_COUNT - 1 - index) * 30}ms`,
  };

  GATHER_STAGES.forEach(({ widths, shift }, stage) => {
    const outerWidth = widths.slice(0, index).reduce((sum, width) => sum + width, 0);
    style[`--gather-x-${stage + 1}`] = `${direction * (index - outerWidth + shift) * 100}%`;
    style[`--gather-width-${stage + 1}`] = widths[index];
  });

  return style as CSSProperties;
}

function CurtainPanel({ side }: { side: 'left' | 'right' }) {
  return (
    <div className={`curtain-panel curtain-panel--${side}`}>
      {Array.from({ length: PLEAT_COUNT }, (_, index) => (
        <span key={index} className="curtain-pleat" style={getPleatStyle(side, index)} />
      ))}
    </div>
  );
}

export function DropVisual({ open, reward }: { open: boolean; reward: ReturnType<typeof getReward> }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`visual${open ? ' visual--open' : ''}`}>
      <div className="side-arch side-arch--left" aria-hidden="true" />
      <div className="side-arch side-arch--right" aria-hidden="true" />
      <div className="artwork">
        <div className="reward-art" aria-hidden={!open}>
          <div className="reward-showcase">
            <span className="reward-kicker">LE DROP DU JOUR</span>
            <div className="drink-stage" aria-hidden="true">
              <div className="reward-glow" />
              {reward.art === 'tea' ? <svg className="drink-hero" viewBox="0 0 240 300" fill="none">
                <defs>
                  <linearGradient id="tea" x1="0" y1="0" x2="1" y2=".12">
                    <stop stopColor="#80503b"/><stop offset=".13" stopColor="#c58d64"/>
                    <stop offset=".39" stopColor="#f5d5ac"/><stop offset=".64" stopColor="#dbab81"/>
                    <stop offset="1" stopColor="#8d5943"/>
                  </linearGradient>
                  <linearGradient id="tea-depth" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#fff3d6" stopOpacity=".18"/><stop offset=".72" stopColor="#9d5532" stopOpacity=".1"/>
                    <stop offset="1" stopColor="#472218" stopOpacity=".48"/>
                  </linearGradient>
                  <linearGradient id="glass" x1="0" x2="1" y1="0" y2="0">
                    <stop stopColor="#fff" stopOpacity=".52"/><stop offset=".08" stopColor="#fff" stopOpacity=".08"/>
                    <stop offset=".3" stopColor="#fff" stopOpacity=".18"/><stop offset=".5" stopColor="#fff" stopOpacity="0"/>
                    <stop offset=".91" stopColor="#fff" stopOpacity=".05"/><stop offset="1" stopColor="#ffe6db" stopOpacity=".58"/>
                  </linearGradient>
                  <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#fff9ef" stopOpacity=".92"/><stop offset=".45" stopColor="#d9c6b6" stopOpacity=".8"/>
                    <stop offset=".58" stopColor="#fffcf6"/><stop offset="1" stopColor="#bda18f"/>
                  </linearGradient>
                  <linearGradient id="straw" x1="0" x2="1" y1="0" y2="0">
                    <stop stopColor="#67172d"/><stop offset=".35" stopColor="#e799a9"/><stop offset=".62" stopColor="#ad3d5d"/><stop offset="1" stopColor="#6e253c"/>
                  </linearGradient>
                  <radialGradient id="pearl" cx=".33" cy=".24" r=".8">
                    <stop stopColor="#82605a"/><stop offset=".3" stopColor="#4b302d"/><stop offset=".85" stopColor="#221318"/><stop offset="1" stopColor="#120e13"/>
                  </radialGradient>
                  <radialGradient id="floor-shadow"><stop stopColor="#09050a" stopOpacity=".65"/><stop offset="1" stopColor="#09050a" stopOpacity="0"/></radialGradient>
                  <clipPath id="tea-clip"><path d="M48 81L65 252Q67 269 120 270Q173 269 175 252L192 81Z"/></clipPath>
                </defs>
                <ellipse cx="120" cy="280" rx="95" ry="13" fill="url(#floor-shadow)"/>
                <g transform="rotate(12 120 148)">
                  <rect x="125" y="8" width="14" height="90" rx="5" fill="url(#straw)" />
                  <ellipse cx="132" cy="10" rx="6.4" ry="2.3" fill="#4a1c2c" stroke="#e3a0ad" strokeWidth="1.4"/>
                  <path d="M42 78L61 254Q63 275 120 276Q177 275 179 254L198 78Z" fill="#c99b80" stroke="#ffe2cf" strokeOpacity=".7" strokeWidth="1.5"/>
                  <g clipPath="url(#tea-clip)">
                    <path d="M44 80H196V278H44Z" fill="url(#tea)"/>
                    <path d="M44 80H196V278H44Z" fill="url(#tea-depth)"/>
                    <ellipse cx="120" cy="83" rx="76" ry="11" fill="#f5d9b9" opacity=".7"/>
                    {[ [70,235,10], [89,229,9], [110,232,10], [131,226,10], [152,234,11], [172,229,9],
                       [76,250,11], [98,248,10], [120,247,11], [142,247,10], [162,250,11],
                       [86,265,11], [109,266,11], [132,265,11], [154,264,10],
                       [94,213,8], [121,218,9], [157,214,8] ].map(([cx,cy,r],i)=>
                      <circle key={i} cx={cx} cy={cy} r={r} fill="url(#pearl)" stroke="#bd8a70" strokeOpacity=".18" strokeWidth=".7"/>)}
                    <path d="M44 80H196V278H44Z" fill="url(#glass)"/>
                  </g>
                  <path d="M52 96L70 245" stroke="white" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M65 107L78 198" stroke="white" strokeOpacity=".17" strokeWidth="7" strokeLinecap="round"/>
                  <path d="M186 100L171 245" stroke="#fff0d4" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M68 261Q120 281 172 261" stroke="#f7d0b2" strokeOpacity=".65" strokeWidth="2"/>
                  <g fill="#fff9ef" stroke="#fff" strokeOpacity=".4" strokeWidth=".5">
                    {[ [71,113,2.5], [84,128,1.7], [63,146,2.1], [82,166,2.4], [97,110,1.3], [171,121,2.7], [161,143,1.8], [177,172,2.1], [158,186,2.5], [69,190,1.3], [91,198,2] ].map(([cx,cy,r],i)=>
                      <ellipse key={i} cx={cx} cy={cy} rx={r*.68} ry={r} fillOpacity=".28"/>)}
                  </g>
                  <path d="M37 71Q37 61 120 61Q203 61 203 71V83Q203 94 120 94Q37 94 37 83Z" fill="url(#lid)" stroke="#fef6eb" strokeOpacity=".8"/>
                  <ellipse cx="120" cy="71" rx="83" ry="12" fill="#ead4bd" stroke="#fff7eb" strokeWidth="1.5"/>
                  <ellipse cx="132" cy="70" rx="8" ry="3.6" fill="#744435"/>
                  <path d="M126 9H139V70Q132 74 125 70Z" fill="url(#straw)"/>
                  <ellipse cx="132" cy="9" rx="6.4" ry="2.3" fill="#4a1c2c" stroke="#e3a0ad" strokeWidth="1.4"/>
                  <path d="M40 83Q120 100 200 83" stroke="#fff" strokeOpacity=".65" strokeWidth="1.4"/>
                </g>
              </svg> : <RewardArtwork art={reward.art} color={reward.color} />}
            </div>
            <div className="reward-copy">
              <strong>{reward.title}.</strong>
              <span>{reward.detail}</span>
            </div>
          </div>
        </div>
        <div className="reveal-curtain" aria-hidden="true">
          <CurtainPanel side="left" />
          <CurtainPanel side="right" />
          <span className="curtain-seam" />
        </div>
        <div className="artwork-closed" aria-hidden={open}>
          {failed ? <div className="asset-error">Visuel indisponible.<br />Ajoute public/assets/drop-realistic.webp.</div> :
            <img src={`${import.meta.env.BASE_URL}assets/drop-realistic.webp`} alt="Cadenas en verre, chrome et orange devant un rideau rose" width="960" height="1200" fetchPriority="high" onError={() => setFailed(true)} />}
        </div>
      </div>
    </div>
  );
}
