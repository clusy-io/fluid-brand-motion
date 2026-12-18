// The storyboard, in order. Scenes change on hard cuts.
//
// layout 'head'  He is on camera (only ever while his eyes are on the lens). For the few things that matter
//                most, big white words stand either side of him.
//   words   one pair is up at a time: { left, right, until }. A side is one line or a list of lines
//           { on, text, size, delay }; { logo: px } is the Fluid lockup file at that height. A line appears
//           at its `on` phrase; the pair leaves at `until`, at the next pair, or with the cut.
//   typed   { on, text, to }: a command typed out across the lower part of the frame, gone by `to`.
//   name    the small name block (first scene only).
// layout 'fig'   A full-screen 3D animation from overlay/figs/, timed to his words inside that file.
//
// Where the cuts are: cut('segment', lo, want, hi) takes seconds inside that take. The windows come
// from measuring his eyes frame by frame: a cut to an animation falls after he finishes the line and
// before his eyes drop; a cut back to him falls after his eyes are up and before he speaks. Inside the
// window the cut lands on the music's beat. splice('segment') is a cut between takes, always hidden
// under an animation.
//
// Captions are separate (built from the transcript in lib.js) and run under everything.

const C_WHAT = cut('hook', 10.75, 11.0, 11.2);              // "...$1 per hour." ends 10.55, eyes drop 11.33
const C_R1 = cut('reasons-1', 8.2, 8.25, 8.45);             // eyes up 8.17 as he starts "First"
const C_PAUSE = cut('reasons-1', 12.65, 12.85, 13.0);       // "...not using." ends 12.50, eyes drop 13.17
const C_R2 = cut('reasons-1', 28.05, 28.1, 28.4);           // eyes up 28.00, "Second" starts 28.50
const C_UPTIME = splice('reasons-2-3');                     // "...expire." ends 31.19, eyes drop 31.75; the take ends 31.50
const C_R3 = cut('reasons-2-3', 43.78, 43.8, 43.95);        // eyes up 43.75, "Third" starts 43.89
const C_FORK = cut('reasons-2-3', 46.5, 47.0, 47.25);       // "...sandbox." ends 46.28, eyes drop 47.42
const C_R4 = splice('reason-4');                            // the take starts as his eyes come up
const C_TIME = cut('reason-4', 86.5, 86.8, 86.95);          // "...machine." ends 86.32, eyes drop 87.08
const C_PRICE_HEAD = splice('price-a');
const C_PRICE = splice('price-b');                          // after "T4 sandbox" a 1.2 s stall and a restart on "With" are cut; the animation starts on "$1"
const C_OUTRO = splice('outro');

window.SCENES = [
  {
    id: 'hook', layout: 'head', from: 0, to: C_WHAT,
    name: { from: 0.7, to: at('the most', 0.1), name: 'Ju Lin', role: "CEO and Co-founder at Fluid (YC W'27)" },
    words: [
      // the Fluid lockup (the brand file, in white) and "Sandbox" in the same white
      { left: { on: 'Fluid Sandbox', logo: 118 }, right: { on: 'Fluid Sandbox', text: 'Sandbox', size: 168, delay: 0.14 }, until: 'the most', untilOffset: 0.25 },
      { left: { on: 'GPU sandbox', text: 'GPU', size: 270 }, right: { on: 'GPU sandbox', text: 'sandbox', size: 168, delay: 0.16 }, until: 'for just', untilOffset: -0.1 },
      { left: { on: 'for just', text: '$1', size: 380, delay: 0.3 }, right: { on: 'for just', text: 'per hour', size: 150, delay: 0.75 } },
    ],
  },
  // "A Fluid Sandbox is a fully snapshotable virtual computer..." and "So here are four reasons to care."
  { id: 'what', layout: 'fig', fig: 'what', from: C_WHAT, to: C_R1 },
  { id: 'r1', layout: 'head', from: C_R1, to: C_PAUSE,
    words: [{ left: { on: 'you can pause', text: 'Pause', size: 230 }, right: { on: 'you can pause', text: 'mid-run', size: 168, delay: 0.35 } }] },
  { id: 'fig-pause', layout: 'fig', fig: 'pause', from: C_PAUSE, to: C_R2 },
  { id: 'r2', layout: 'head', from: C_R2, to: C_UPTIME,
    words: [{ left: { on: 'your sandbox', text: 'Never', size: 210, delay: 0.3 }, right: { on: "doesn't expire", text: 'expires', size: 190, delay: 0.25 } }] },
  { id: 'fig-uptime', layout: 'fig', fig: 'uptimeNight', from: C_UPTIME, to: C_R3 },
  { id: 'r3', layout: 'head', from: C_R3, to: C_FORK,
    words: [{ left: { on: 'you can fork', text: 'Fork', size: 260 }, right: [{ on: 'a running sandbox', text: 'a running', size: 96, small: true }, { on: 'a running sandbox', text: 'sandbox', size: 168, delay: 0.25 }] }] },
  { id: 'fig-fork', layout: 'fig', fig: 'fork', from: C_FORK, to: C_R4 },
  { id: 'r4', layout: 'head', from: C_R4, to: C_TIME,
    words: [{ left: { on: 'VM time machine', text: 'VM', size: 270 }, right: [{ on: 'VM time machine', text: 'time', size: 150, delay: 0.3 }, { on: 'VM time machine', text: 'machine', size: 150, delay: 0.5 }] }] },
  { id: 'fig-time', layout: 'fig', fig: 'time', from: C_TIME, to: C_PRICE_HEAD },
  { id: 'price-head', layout: 'head', from: C_PRICE_HEAD, to: C_PRICE,
    words: [{ left: { on: 'T4', text: 'T4', size: 290 }, right: { on: 'T4', text: 'sandboxes', size: 150, delay: 0.45 } }] },
  // "$1 per hour for the whole VM machine. This includes the GPU, CPU, RAM, and disk. No added charge before checkout."
  { id: 'fig-price', layout: 'fig', fig: 'price', from: C_PRICE, to: C_OUTRO },
  {
    // The close and sign-off, from the last take. The address, then the command typed out as he says "copy the
    // command"; it is gone before "we're excited to see...", so the sign-off is just him.
    id: 'outro', layout: 'head', from: C_OUTRO, to: T.speech_end,
    words: [{ right: { on: 'fluid', text: 'fluid.sh', size: 150, mono: true }, until: 'Copy the command', untilOffset: -0.15 }],
    typed: { on: 'Copy the command', offset: -0.05, text: COMMAND, to: at("we're excited", -0.2, C_OUTRO) },
  },
  { id: 'end', layout: 'end', from: T.speech_end, to: T.duration, title: 'GPU sandboxes for $1 per hour', url: 'fluid.sh' },
];
