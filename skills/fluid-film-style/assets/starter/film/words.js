// Everything a new film changes first: the beat, when each thing begins, the words, the numbers, the pictures.
// The words and numbers here are samples. Every number of a real film comes from its own measured run.

// ---- the clock: every cut stands on a beat of the track (python3 beats.py TRACK.mp3 finds these) ---------------------
window.FILM = { fps: 60, bpm: 120, first: 0 };               // first: the film's second of beat 0
const at = (beat) => FILM.first + beat * 60 / FILM.bpm;
window.T = {
  hook: at(0), hook2: at(4),                                 // two pairs of lines over the best picture
  desk: at(8), same: at(12), zoom: at(12), full: at(14),     // the desktop holds still, then the camera goes into its live window
  specs: at(16),                                             // four words, two beats each, a new shot under each
  fork: at(24), split: at(26), wall: at(27.4), done: at(35), // one becomes nine; one bar counts
  graph: at(36), grow: at(37), grown: at(40.4), times: at(41),
  end: at(48), so: at(49), terms: at(50), price: at(56), site: at(58),
  stop: at(65),
};
window.CUTS = [T.desk, T.fork, T.graph, T.end];              // where the stepped wipe runs: where the ground changes. Every other change is a hard cut

// ---- the words. "|" breaks a line in the upright film only ----------------------------------------------------------
window.WORDS = {
  hook: ['A full|GPU desktop', 'for $1 an hour.'],           // plain line, then the line in the white box
  hook2: ['Train your model', 'and watch it move.'],
  own: ['Its own|GPU desktop.'],
  same: ['Trains and renders', 'on the same GPU.'],
  specs: ['NVIDIA T4', '8 vCPUs', '16 GB memory', 'Full Linux'],
  fork: ['Fork it|while it runs.'],
  so: 'for',
  terms: ['training', 'inference', 'fine-tuning', 'rendering', 'robotics', 'simulations'],
  price: '$1', per: '/ GPU hour for NVIDIA T4', site: 'fluid.sh',
};

// ---- the numbers ----------------------------------------------------------------------------------------------------
const span = (s) => { s = Math.round(s); return s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')} min` : s >= 600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
window.NUMBERS = {
  run: { seconds: 239, count: 144, unit: 'frames' },         // the counter under the nine: its time and its count
  graph: {
    caption: 'One video, 144 frames',
    a: { name: 'Your laptop', value: 4133 }, b: { name: 'Fluid Sandboxes', value: 239 },
    say: span, times: ['17×', 'faster'],                     // for a price: say: (v) => `$${v.toFixed(2)}`, times: ['33%', 'less']
    note: ['Sample numbers: replace them', 'with your own measurement.'],
  },
};

// ---- the pictures: out/assets/<wide|tall>/<dir>/0001.jpg, 0002.jpg ... Without a shot, placeholder.js draws one ------
// hook: { dir: 'hook', frames: 240 }, live: { dir: 'live', frames: 240 }, desk: { dir: 'desk', frames: 480, wideOnly: true } ...
window.SHOTS = {};
// where the live window stands in the 1920x1080 recording of the desktop: x, y, width, height
window.LIVE = [808, 60, 1088, 612];
