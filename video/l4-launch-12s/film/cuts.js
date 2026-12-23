// The cut list of the 12 second film. Every cut stands on the track's beat (120 a minute: a beat is 0.5 s, 30 pictures).
// The shots are those of the 20 second film, in ../l4-launch/out/assets (three of them, "...2", are cut from that film: README.md).
// at: the film's second; shot: the folder of numbered pictures; from, n: its first picture here, and how many of them play in the cut's time
// (more than there is time for: the shot runs faster); step: 2 where only every second picture is there; word: what stands on it.
// go: which way the camera comes in and leaves (in, out, left, right, up, down); two cuts of one way read as one movement. size: how far.
// Without `go` a cut is played as in the 20 second film: one picture of the shot for one of the film, and `push`.
window.CUTS = [
  // the opening, picture for picture the 20 second film's
  { at: 0.0, shot: 'car_hook', from: 1, push: [1, 1], word: 'l4' },
  { at: 1.5, shot: 'car_pass', from: 7 },
  // a word on every beat, two shots on every word
  { at: 2.0, shot: 'car_mass', from: 24, n: 32, go: 'in', word: 'Train.' },
  { at: 2.25, shot: 'field_0', from: 12, n: 17, go: 'in', word: 'Train.' },
  { at: 2.5, shot: 'ro_walk', from: 1, n: 32, go: 'in', word: 'Simulate.' },
  { at: 2.75, shot: 'ro_close', from: 1, n: 32, go: 'in', word: 'Simulate.' },
  { at: 3.0, shot: 'ch_low', from: 3, n: 26, go: 'left', word: 'Infer.' },
  { at: 3.25, shot: 'pa_build', from: 1, n: 32, go: 'left', word: 'Infer.', ink: true },
  { at: 3.5, shot: 'yosemite2', from: 1, n: 15, go: 'out', word: 'Render.' },
  { at: 3.75, shot: 'nine', from: 1, n: 32, go: 'out', size: 0.2, word: 'Render.', grade: 'brightness(0.9) contrast(1.12) saturate(1.2)' },
  // the drop
  { at: 4.0, shot: 'quake_c2', from: 1, n: 15, go: 'in', word: 'Play.' },
  { at: 4.25, shot: 'mz_chase', from: 6, n: 17, go: 'in', word: 'Play.' },
  { at: 4.5, shot: 'ro_field', from: 1, n: 32, go: 'up', size: 0.5 },
  // the order in which the light of the picture's fields changes least often, in both shapes (check.py counts it)
  { at: 5.0, shot: 'car_top', from: 6, n: 17, go: 'right', size: 0.6 },
  { at: 5.25, shot: 'ch_fly', from: 9, n: 12, go: 'in', size: 0.3, grade: 'brightness(0.88)' },
  { at: 5.5, shot: 'mz_wall', from: 14, n: 17, go: 'out' },
  { at: 5.75, shot: 'ro_foot', from: 1, n: 17, go: 'left' },
  { at: 6.0, shot: 'ink_jump', from: 1, n: 17, go: 'left' },
  { at: 6.25, shot: 'pa_wall', from: 9, n: 15, go: 'in', size: 0.5 },
  { at: 6.5, shot: 'ch_king', from: 10, n: 17, go: 'in' },
  { at: 6.75, shot: 'car_smoke', from: 8, n: 17, go: 'right', grade: 'brightness(0.93)' },
  // twice as fast
  { at: 7.0, shot: 'ro_sun', from: 1, n: 17, go: 'right' },
  { at: 7.125, shot: 'pa_turn', from: 10, n: 17, go: 'right' },
  { at: 7.25, shot: 'mz_catch', from: 12, n: 17, go: 'in' },
  { at: 7.375, shot: 'car_line', from: 30, n: 17, go: 'in', grade: 'brightness(0.88)' },
  // four steps towards one robot
  { at: 7.5, shot: 'field_64', from: 1, n: 17, go: 'in' },
  { at: 7.625, shot: 'ro_front', from: 1, n: 9, go: 'in' },
  { at: 7.75, shot: 'ro_close', from: 12, n: 14, go: 'in' },
  { at: 7.875, shot: 'ro_face', from: 1, n: 9, go: 'in', size: 0.4 },
  { at: 8.0 },
];
window.TIMES = { now: 0.5, best: 8.0, card: 9.0, stop: 12.0 };
