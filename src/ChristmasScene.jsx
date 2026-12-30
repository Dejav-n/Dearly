function ChristmasScene() {
  return (
    <svg
      className="christmas-room-art"
      viewBox="0 0 760 340"
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="room-wall" x1="0" x2="0.85" y1="0" y2="1">
          <stop offset="0" stopColor="#503a2d" />
          <stop offset="0.55" stopColor="#3d2c22" />
          <stop offset="1" stopColor="#2b211b" />
        </linearGradient>
        <linearGradient id="window-glass" x1="0" x2="0.8" y1="0" y2="1">
          <stop offset="0" stopColor="#172844" />
          <stop offset="1" stopColor="#536783" />
        </linearGradient>
        <linearGradient id="floor-light" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#76563b" />
          <stop offset="1" stopColor="#493323" />
        </linearGradient>
        <linearGradient id="moonlight-beam" x1="0.5" x2="0.5" y1="0" y2="1">
          <stop offset="0" stopColor="#f7f3dc" stopOpacity="0.03" />
          <stop offset="0.42" stopColor="#f7f3dc" stopOpacity="0.13" />
          <stop offset="1" stopColor="#f7f3dc" stopOpacity="0.38" />
        </linearGradient>
        <radialGradient id="moonlight-pool">
          <stop offset="0" stopColor="#f5edcf" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f5edcf" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tree-moon-glow">
          <stop offset="0" stopColor="#e9edce" stopOpacity="0.3" />
          <stop offset="1" stopColor="#e9edce" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon-halo">
          <stop offset="0.52" stopColor="#fff5c7" stopOpacity="0.58" />
          <stop offset="1" stopColor="#fff5c7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon-surface" cx="38%" cy="34%">
          <stop offset="0" stopColor="#fffbe7" />
          <stop offset="0.75" stopColor="#f8eab8" />
          <stop offset="1" stopColor="#d8c98e" />
        </radialGradient>
        <radialGradient id="gift-glow">
          <stop offset="0" stopColor="#fff0b0" stopOpacity="0.78" />
          <stop offset="1" stopColor="#fff0b0" stopOpacity="0" />
        </radialGradient>
        <clipPath id="skylight-clip">
          <path d="M516 34 695 19 721 91 496 131Z" />
        </clipPath>
      </defs>

      <rect width="760" height="340" fill="url(#room-wall)" />
      <path d="M0 0H760V22L620 55H0Z" fill="#d0a578" opacity="0.06" />
      <path d="M420 0H760V154H420Z" fill="#1b130e" opacity="0.32" />
      <path d="M430 0 483 152M488 0 541 152M546 0 599 152M604 0 657 152M662 0 715 152M720 0 760 118" fill="none" stroke="#120d09" strokeOpacity="0.38" strokeWidth="3" />
      <path d="M431 0 484 152M489 0 542 152M547 0 600 152M605 0 658 152M663 0 716 152M721 0 760 118" fill="none" stroke="#c09367" strokeOpacity="0.06" />
      <g className="christmas-wood-grain" fill="none">
        <path d="M0 42H760M0 91H760M0 141H760M0 191H760M0 241H760" stroke="#160f0c" strokeOpacity="0.35" strokeWidth="2" />
        <path d="M0 44H760M0 93H760M0 143H760M0 193H760M0 243H760" stroke="#d4aa7e" strokeOpacity="0.07" />
        <path d="M124 0V42M548 43V91M264 92V141M683 142V191M168 192V241M568 242V278" stroke="#1b120d" strokeOpacity="0.25" strokeWidth="2" />
      </g>
      <path d="M0 145H760V281H0Z" fill="#1d1510" opacity="0.18" />
      <path d="M0 278H760V340H0Z" fill="url(#floor-light)" />
      <path d="M0 280H760" stroke="#d5ae80" strokeOpacity="0.22" strokeWidth="3" />
      <path d="M0 310H760M0 337H760" stroke="#261910" strokeOpacity="0.35" />
      <path d="M144 281V340M522 281V340" stroke="#342316" strokeOpacity="0.35" />

      <g className="christmas-skylight">
        <path d="M510 27 700 11 731 97 487 138Z" fill="#1b120d" />
        <path d="M516 34 695 19 721 91 496 131Z" fill="url(#window-glass)" stroke="#64462f" strokeWidth="5" />
        <g clipPath="url(#skylight-clip)">
          <rect x="488" y="14" width="250" height="126" fill="url(#window-glass)" />
          <path d="M607 78 585 117M607 78 624 108" fill="none" stroke="#fff4d0" strokeOpacity="0.22" strokeWidth="1.5" />
          <circle className="christmas-moon-halo" cx="607" cy="78" r="67" fill="url(#moon-halo)" />
          <circle className="christmas-room-moon" cx="607" cy="78" r="35" fill="url(#moon-surface)" />
          <circle cx="595" cy="69" r="5" fill="#d8cb9d" opacity="0.32" />
          <circle cx="620" cy="88" r="7" fill="#d8cb9d" opacity="0.28" />
          <circle cx="612" cy="58" r="3" fill="#d8cb9d" opacity="0.35" />
          <path d="M526 49l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM686 48l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff5d5" opacity="0.78" />
          <circle cx="526" cy="103" r="1.5" fill="#fff5d5" opacity="0.8" />
          <circle cx="669" cy="33" r="1.5" fill="#fff5d5" opacity="0.65" />
          <circle cx="700" cy="78" r="2" fill="#fff5d5" opacity="0.72" />
          <g className="christmas-sleigh-flight" transform="translate(490 48)" fill="#121a2b">
            <animateTransform
              attributeName="transform"
              type="translate"
              additive="sum"
              values="-260 0; 235 0; -260 0"
              dur="11s"
              repeatCount="indefinite"
            />
            <g className="christmas-reindeer">
              <path d="M5 38Q17 27 38 32L52 37 63 31 69 20 77 17 81 10 84 11 82 18 88 14 90 16 84 23 78 24 74 40 68 45 64 58 60 59 59 45 47 45 44 58 40 58 39 44 22 45 20 57 16 57 16 44 8 45Z" />
              <path d="M77 18 71 8 73 6 80 15 84 4 87 5 85 17M83 16 92 8 94 10 87 20" fill="none" stroke="#121a2b" strokeLinecap="round" strokeWidth="2.6" />
              <path d="M28 31Q35 18 42 17L46 20 40 25 38 34M30 43 28 51M55 42 56 52" fill="none" stroke="#121a2b" strokeLinecap="round" strokeWidth="2.5" />
            </g>
            <g className="christmas-reindeer christmas-reindeer-second" transform="translate(45 4) scale(0.82)">
              <path d="M5 38Q17 27 38 32L52 37 63 31 69 20 77 17 81 10 84 11 82 18 88 14 90 16 84 23 78 24 74 40 68 45 64 58 60 59 59 45 47 45 44 58 40 58 39 44 22 45 20 57 16 57 16 44 8 45Z" />
              <path d="M77 18 71 8 73 6 80 15 84 4 87 5 85 17M83 16 92 8 94 10 87 20" fill="none" stroke="#121a2b" strokeLinecap="round" strokeWidth="2.6" />
              <path d="M28 31Q35 18 42 17L46 20 40 25 38 34M30 43 28 51M55 42 56 52" fill="none" stroke="#121a2b" strokeLinecap="round" strokeWidth="2.5" />
            </g>
            <path d="M88 35Q107 38 126 36" fill="none" stroke="#121a2b" strokeWidth="2" />
            <path d="M124 37Q140 27 165 32L183 39 179 47Q151 54 130 47Z" />
            <path d="M124 47Q147 55 178 48Q176 57 148 59L131 57Q141 65 166 62" fill="none" stroke="#121a2b" strokeLinecap="round" strokeWidth="3" />
            <path d="M142 32Q142 19 152 17L162 20 168 31 163 37 150 36Z" />
            <circle cx="154" cy="18" r="8" />
            <path d="M146 17Q148 7 162 10L169 17 159 16 151 21Z" />
            <path d="M164 23Q174 25 176 32L169 36 162 31Z" />
            <circle cx="157" cy="17" r="1.2" fill="#fff1d2" />
          </g>
          <path d="M526 43 681 30M510 117 706 84" fill="none" stroke="#fff5d5" strokeOpacity="0.08" strokeWidth="2" />
        </g>
        <path d="M516 34 695 19 721 91 496 131Z" fill="none" stroke="#a27a55" strokeOpacity="0.3" strokeWidth="2" />
      </g>

      <g className="christmas-room-lamp">
        <path d="M585 117 490 281H712L624 108Z" fill="url(#moonlight-beam)" />
        <path d="M594 113 545 278H668L617 110Z" fill="#f3f0d7" opacity="0.07" />
        <ellipse cx="573" cy="226" rx="83" ry="76" fill="url(#tree-moon-glow)" />
        <ellipse cx="606" cy="279" rx="108" ry="23" fill="url(#moonlight-pool)" />
        <path d="M585 117 500 281M624 108 710 281" fill="none" stroke="#f8f2d9" strokeOpacity="0.18" strokeWidth="1.5" />
        <circle cx="607" cy="113" r="5" fill="#ffefbc" />
        <circle cx="607" cy="113" r="16" fill="#fff1be" opacity="0.13" />
      </g>

      <g className="christmas-bed">
        <rect x="38" y="194" width="333" height="88" rx="19" fill="#273248" />
        <rect x="46" y="199" width="318" height="64" rx="17" fill="#b9a79f" />
        <rect x="50" y="207" width="301" height="50" rx="15" fill="#eee3d7" />
        <path d="M45 239Q143 220 225 238T360 234V270H46Z" fill="#7486a1" />
        <path d="M45 245Q125 225 207 243T359 239V274H47Z" fill="#9baac0" />
        <rect x="55" y="268" width="13" height="27" rx="5" fill="#4a3e45" />
        <rect x="339" y="268" width="13" height="27" rx="5" fill="#4a3e45" />
        <path d="M184 237Q184 224 196 223H250Q263 224 263 237V247Q249 253 232 251L197 250Q184 247 184 237Z" fill="#f4e9dc" />
        <path d="M190 230Q197 225 205 226M252 229Q258 232 258 238M193 245Q199 249 208 249" fill="none" stroke="#d4c6b8" strokeOpacity="0.62" strokeLinecap="round" strokeWidth="1.5" />
        <path d="M195 230Q211 211 231 216Q248 219 252 239L244 255H195Z" fill="#d8a884" />
        <path d="M201 219Q211 204 231 211L244 222 236 225Q226 216 210 226Z" fill="#483a3e" />
        <path d="M222 230q5 4 10 0" fill="none" stroke="#513638" strokeLinecap="round" strokeWidth="1.6" />
        <path d="M229 235q4 2 7 0" fill="none" stroke="#a56e62" strokeLinecap="round" strokeWidth="1.4" />
        <path d="M208 239Q222 234 242 245L250 264H204Z" fill="#8a9ab1" />
        <path d="M51 245Q116 231 180 246T354 243V273H51Z" fill="#667a99" />
        <path d="M55 248Q131 234 188 249T350 246" fill="none" stroke="#c4ced7" strokeOpacity="0.55" strokeWidth="2" />
        <text className="christmas-dream-z" x="257" y="205">z</text>
        <text className="christmas-dream-z christmas-dream-z-two" x="274" y="190">z</text>
        <text className="christmas-dream-z christmas-dream-z-three" x="291" y="177">z</text>
      </g>

      <g className="christmas-tree">
        <path d="M568 147 531 201H548L517 235H543L520 263H616L593 235H620L589 201H606Z" fill="#213c3a" />
        <path d="M568 151 540 197H554L527 231H548L529 258H606L586 231H609L582 197H596Z" fill="#41685c" />
        <path d="M568 159 546 196M568 174 538 217M568 188 535 240M570 165 589 199M570 180 599 220M570 197 605 241" fill="none" stroke="#8ba58a" strokeOpacity="0.62" strokeWidth="2" />
        <rect x="562" y="255" width="15" height="24" rx="3" fill="#765644" />
        <path className="christmas-tree-garland" d="M548 201Q569 211 588 201M540 220Q569 232 596 218M533 241Q568 253 601 239" fill="none" stroke="#f6ce78" strokeOpacity="0.84" strokeWidth="2" />
        <path className="christmas-tree-star" d="m569 136 4 9 10 1-7 6 2 10-9-5-9 5 2-10-7-6 10-1z" fill="#ffe59a" />
        <circle className="christmas-tree-light light-one" cx="550" cy="207" r="3" fill="#ffdb83" />
        <circle className="christmas-tree-light light-two" cx="584" cy="222" r="3" fill="#f3a5a9" />
        <circle className="christmas-tree-light light-three" cx="550" cy="237" r="3" fill="#a9d8e2" />
        <circle className="christmas-tree-light light-four" cx="588" cy="246" r="3" fill="#ffdf8d" />
      </g>

      <g className="christmas-present">
        <ellipse className="christmas-present-glow" cx="606" cy="277" rx="70" ry="27" fill="url(#gift-glow)" />
        <path d="M583 257H628V282H583Z" fill="#b34f58" />
        <path d="M579 252H632V262H579Z" fill="#d46c69" />
        <path d="M602 252H609V282H602Z" fill="#f1cf82" />
        <path d="M605 253Q590 243 592 250Q595 257 605 255M606 253Q621 242 621 250Q620 256 606 255" fill="none" stroke="#f4d98d" strokeLinecap="round" strokeWidth="3" />
        <path d="M590 266H599M613 271H623" stroke="#f7c8a9" strokeOpacity="0.65" strokeWidth="2" />
      </g>

      <g className="christmas-room-snow">
        <circle cx="405" cy="45" r="2" />
        <circle cx="425" cy="111" r="1.5" />
        <circle cx="414" cy="172" r="2" />
        <circle cx="731" cy="198" r="1.5" />
        <circle cx="430" cy="225" r="2" />
        <circle cx="700" cy="166" r="1.5" />
      </g>
    </svg>
  )
}

export default ChristmasScene
