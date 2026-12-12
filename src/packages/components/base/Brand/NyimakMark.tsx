import cn from '@/designs/utils/cn';

export interface NyimakMarkProps {
  className?: string;
  /** Moves the waveform bars, for a recording in progress. */
  animated?: boolean;
}

/** Bars of the waveform inside the bubble: x, top, bottom (logo concept C). */
const BARS = [
  [40, 54, 66],
  [56, 44, 76],
  [72, 50, 70],
  [88, 56, 64]
] as const;

/** Logo concept C: a mint speech bubble holding a waveform. */
function NyimakMark(_props: NyimakMarkProps) {
  const { className, animated = false } = _props;

  return (
    <svg className={cn(['shrink-0', className])} viewBox="0 0 128 128" aria-hidden="true">
      <rect width="128" height="128" rx="34" fill="#8FD9B6" />
      <path
        d="M30 26 h68 a14 14 0 0 1 14 14 v40 a14 14 0 0 1 -14 14 h-34 l-20 16 v-16 h-14 a14 14 0 0 1 -14 -14 v-40 a14 14 0 0 1 14 -14 z"
        fill="#FFF4E6"
      />
      <g stroke="#3A2333" strokeWidth="9" strokeLinecap="round">
        {BARS.map(([x, top, bottom], index) => (
          <path
            key={x}
            d={`M${x} ${top} V${bottom}`}
            className={animated ? 'animate-eq' : undefined}
            style={animated ? { transformBox: 'fill-box', transformOrigin: 'center', animationDelay: `${index * 0.15}s` } : undefined}
          />
        ))}
      </g>
    </svg>
  );
}

export default NyimakMark;
