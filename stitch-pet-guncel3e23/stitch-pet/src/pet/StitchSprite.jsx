import { STITCH_IMAGES } from '../config.js';

// Gerçek görseller src/config.js > STITCH_IMAGES içinden gelir. Yoksa bu ayrıntılı yer tutucu çizim kullanılır.
const SPOTS = [[38, 62, 16], [58, 70, 12], [46, 44, 10], [30, 76, 14], [63, 52, 9], [50, 82, 12]];
const SPOTS_BY_LEVEL = [0, 2, 4, 6];
const OPEN = ['happy', 'dance', 'wave', 'jump', 'flower', 'react'];
const LID = [0, 3.2, 5.8, 8.4]; // yorgunluk: göz kapağı kapanma miktarı

function Flower() {
  return (
    <svg className="stitch__flower" viewBox="-30 -50 60 100" aria-hidden="true">
      <path d="M0 0C-3 18 3 30 0 46" stroke="#4f9a5a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M1 28c10-10 18-8 20-6-4 10-12 11-20 6z" fill="#5fb06a" />
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy="-13" rx="7.5" ry="13" fill="#ff9ab5" transform={`rotate(${a})`} />)}
      <circle r="7" fill="#ffd36e" />
    </svg>
  );
}

function Face({ mode, tired }) {
  const mouth = (() => {
    if (mode === 'dead') return <path d="M44 57h12" stroke="#1b1b2f" strokeWidth="2" strokeLinecap="round" />;
    if (mode === 'sleep') return <path d="M45 56q5 2 10 0" stroke="#1b1b2f" strokeWidth="1.8" fill="none" strokeLinecap="round" />;
    if (mode === 'yawn') return <><ellipse className="stitch__mouth" cx="50" cy="58" rx="5.5" ry="7" fill="#3a1530" /><ellipse cx="50" cy="61.5" rx="3.6" ry="2.6" fill="#ff7f9b" /></>;
    if (mode === 'eat') return <><ellipse className="stitch__mouth stitch__mouth--chew" cx="50" cy="57" rx="5" ry="4" fill="#3a1530" /><ellipse cx="50" cy="59" rx="3" ry="1.8" fill="#ff7f9b" /></>;
    if (OPEN.includes(mode)) return <><path d="M42 54q8 12 16 0z" fill="#3a1530" /><ellipse cx="50" cy="59.4" rx="3.6" ry="2.2" fill="#ff7f9b" /></>;
    if (tired >= 3) return <path d="M44 58q6-4 12 0" stroke="#1b1b2f" strokeWidth="1.8" fill="none" strokeLinecap="round" />;
    return <path d="M43.5 55q6.5 5.5 13 0" stroke="#1b1b2f" strokeWidth="1.8" fill="none" strokeLinecap="round" />;
  })();
  const brow = tired >= 2 || mode === 'sleep' ? 'M32 30q6 2 13 -1M55 29q7 3 13 1' : mode === 'react' ? 'M32 26q6-5 13-1M55 25q7-4 13 1' : 'M32 28q6-3.5 13-.5M55 27.5q7-3 13 .5';
  const closed = mode === 'sleep';
  return (
    <>
      <path d={brow} stroke="#27418f" strokeWidth="1.7" fill="none" strokeLinecap="round" opacity=".75" />
      {mode === 'dead' ? (
        <path d="M34 34l10 12M44 34L34 46M56 34l10 12M66 34L56 46" stroke="#1b1b2f" strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : closed ? (
        <path d="M33 41q6 5 12 0M55 41q6 5 12 0" stroke="#1b1b2f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      ) : (
        <g className="stitch__eyes">
          {[39, 61].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="40" rx="6.6" ry="8.6" fill="#15152b" />
              <g className="stitch__pupil"><ellipse cx={cx} cy="41" rx="4.2" ry="6" fill="#0a0a18" /><circle cx={cx + 2} cy="37" r="2.3" fill="#fff" /><circle cx={cx - 2.2} cy="44" r="1.1" fill="#fff" opacity=".8" /></g>
              {tired >= 2 && <ellipse cx={cx} cy="50.6" rx="6.4" ry="1.7" fill="#25368a" opacity=".4" />}
              {tired > 0 && <ellipse cx={cx} cy="32.4" rx="8" ry={LID[tired]} fill="#3d70d1" />}
            </g>
          ))}
        </g>
      )}
      <circle cx="30.5" cy="50" r="4.2" fill="#ff8aa6" opacity=".38" /><circle cx="69.5" cy="50" r="4.2" fill="#ff8aa6" opacity=".38" />
      <ellipse cx="50" cy="47.6" rx="4.4" ry="3.2" fill="#1b1b2f" /><ellipse cx="48.6" cy="46.4" rx="1.5" ry=".9" fill="#fff" opacity=".7" />
      {mouth}
    </>
  );
}

function Drawing({ mode, tired }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="sf" cx=".4" cy=".3" r=".9"><stop offset="0" stopColor="#6ba0f6" /><stop offset=".6" stopColor="#3f78d6" /><stop offset="1" stopColor="#2f5bb5" /></radialGradient>
        <radialGradient id="sb" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#e3eeff" /><stop offset="1" stopColor="#a9c6f2" /></radialGradient>
        <linearGradient id="se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8629f" /><stop offset="1" stopColor="#7a3f86" /></linearGradient>
      </defs>
      <g className="stitch__body">
        <path className="stitch__tail" d="M64 86c14 3 24-7 21-20" stroke="#3a6fd0" strokeWidth="7" strokeLinecap="round" fill="none" />
        <g className="stitch__ear stitch__ear--l"><path d="M22 40C6 20 3 6 11 2c15 4 25 20 27 33z" fill="url(#sf)" /><path d="M20 32C13 22 11 14 14 9c8 4 15 12 17 21z" fill="url(#se)" /></g>
        <g className="stitch__ear stitch__ear--r"><path d="M78 40c16-20 19-34 11-38-15 4-25 20-27 33z" fill="url(#sf)" /><path d="M80 32c7-10 9-18 6-23-8 4-15 12-17 21z" fill="url(#se)" /></g>
        {[[38, 91], [62, 91]].map(([x, y], i) => (
          <g key={x} className={`stitch__leg${i ? ' stitch__leg--r' : ''}`}>
            <ellipse cx={x} cy={y} rx="9.5" ry="7" fill="url(#sf)" />
            {[-4, 0, 4].map((d) => <ellipse key={d} cx={x + d} cy={y + 5.6} rx="1.7" ry="2" fill="#27418f" />)}
          </g>
        ))}
        <ellipse cx="50" cy="72" rx="22.5" ry="20" fill="url(#sf)" />
        <ellipse cx="50" cy="76" rx="13.5" ry="12.5" fill="url(#sb)" /><path d="M44 70q6 3 12 0" stroke="#8fb0e6" strokeWidth="1.2" fill="none" opacity=".7" />
        {[[27, 70], [73, 70]].map(([x, y], i) => (
          <g key={x} className={`stitch__arm${i ? ' stitch__arm--r' : ''}`}>
            <ellipse cx={x} cy={y} rx="6.3" ry="10.4" fill="url(#sf)" />
            {[-3, 0, 3].map((d) => <ellipse key={d} cx={x + d} cy={y + 9.6} rx="1.4" ry="2.2" fill="#27418f" />)}
          </g>
        ))}
        <g className="stitch__head">
          <path d="M43 18l3-9 4 8 4-8 3 9z" fill="url(#sf)" />
          <ellipse cx="50" cy="42" rx="30.5" ry="26.5" fill="url(#sf)" />
          <path d="M33 52q17 17 34 0q-3 -9 -17 -9t-17 9z" fill="url(#sb)" opacity=".92" />
          <Face mode={mode} tired={tired} />
        </g>
      </g>
    </svg>
  );
}

export default function StitchSprite({ mode, facing = 1, dirt = 0, tired = 0 }) {
  const file = STITCH_IMAGES[mode] ?? STITCH_IMAGES.idle;
  const spots = SPOTS.slice(0, SPOTS_BY_LEVEL[dirt] ?? 0);
  return (
    <div className={`stitch stitch--${mode} tired-${tired} dirt-${dirt}`} style={{ transform: `scaleX(${facing})` }}>
      {file
        ? <img className="stitch__img" src={`${import.meta.env.BASE_URL}${file}`} alt="" draggable="false" />
        : <Drawing mode={mode} tired={tired} />}
      {dirt > 0 && mode !== 'dead' && (
        <div className="dirt" aria-hidden="true">
          {spots.map(([l, t, s], i) => <i key={i} style={{ left: `${l}%`, top: `${t}%`, width: `${s * 0.9}%`, height: `${s * 0.9}%` }} />)}
          {dirt >= 2 && <><b className="stink s1">~</b><b className="stink s2">~</b></>}
          {dirt >= 3 && <><u className="fly f1" /><u className="fly f2" /></>}
        </div>
      )}
      {mode === 'flower' && <Flower />}
      {mode === 'sleep' && <span className="stitch__zzz">z z</span>}
      {tired >= 2 && mode !== 'sleep' && mode !== 'dead' && <span className="stitch__yz">z</span>}
      {tired >= 3 && mode !== 'sleep' && mode !== 'dead' && <i className="stitch__sweat" aria-hidden="true" />}
    </div>
  );
}
