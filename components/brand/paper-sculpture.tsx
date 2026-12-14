import { TACTILE_THEME as colors } from '@/lib/design/theme';

export function PaperSculpture() {
  return (
    <svg viewBox="0 0 1040 500" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full">
      <defs>
        <linearGradient id="paper-blue" x1="0" x2="1"><stop stopColor="#294681" /><stop offset="0.5" stopColor={colors.cobalt} /><stop offset="1" stopColor="#274582" /></linearGradient>
        <linearGradient id="paper-gold" x1="0" x2="1"><stop stopColor="#CB8D2B" /><stop offset="0.45" stopColor={colors.marigold} /><stop offset="1" stopColor="#D49A31" /></linearGradient>
        <linearGradient id="paper-teal" x1="0" x2="1"><stop stopColor="#215D55" /><stop offset="0.5" stopColor={colors.teal} /><stop offset="1" stopColor="#21685E" /></linearGradient>
        <linearGradient id="paper-coral" x1="0" x2="1"><stop stopColor="#C04C32" /><stop offset="0.4" stopColor={colors.coral} /><stop offset="1" stopColor="#B5462D" /></linearGradient>
      </defs>
      <g filter="url(#tactile-paper-grain)">
        <path d="M18 112 110 40 230 126V500H18Z" fill="url(#paper-blue)" />
        <path d="M18 112Q18 91 44 76L110 28 230 112 109 196Q18 160 18 112Z" fill={colors.cobalt} />
        <path d="M109 196 230 112V500H109Z" fill="#254680" opacity="0.5" />
        <path d="M190 162H318V500H190Z" fill="url(#paper-coral)" /><ellipse cx="254" cy="162" rx="64" ry="49" fill={colors.coral} />
        <path d="M298 210H428V500H298Z" fill="url(#paper-blue)" /><ellipse cx="363" cy="210" rx="65" ry="49" fill={colors.cobalt} />
        <path d="M142 317H296V500H142Z" fill="url(#paper-gold)" /><ellipse cx="219" cy="317" rx="77" ry="57" fill="#EDBB57" />
        <path d="M402 258H566V500H402Z" fill="url(#paper-teal)" /><ellipse cx="484" cy="258" rx="82" ry="56" fill="#378E82" />
        <path d="M566 302H666V500H566Z" fill="url(#paper-gold)" /><ellipse cx="616" cy="302" rx="50" ry="42" fill="#EDBB57" />
        <path d="M744 208H910V500H744Z" fill="url(#paper-teal)" /><ellipse cx="827" cy="208" rx="83" ry="58" fill="#398E83" />
        <path d="M646 336H778V500H646Z" fill="url(#paper-blue)" /><ellipse cx="712" cy="336" rx="66" ry="48" fill={colors.cobalt} />
        <path d="M906 351H1018V500H906Z" fill="url(#paper-coral)" /><ellipse cx="962" cy="351" rx="56" ry="49" fill={colors.coral} />
        <path d="M778 379H952V500H778Z" fill="url(#paper-coral)" /><ellipse cx="865" cy="379" rx="87" ry="59" fill="#ED896C" />
      </g>
    </svg>
  );
}
