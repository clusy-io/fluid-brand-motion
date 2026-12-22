// The cut list. Every cut stands on the track's beat (120 a minute: a beat is 0.5 s, 30 pictures).
// at: the film's second; shot: the folder of numbered pictures in out/assets/wide and out/assets/tall; from: its first picture here;
// rate: pictures of the shot for one of the film (1 if left out); push: [from, to] how large the picture is drawn; grade: a filter;
// x: for a shot that exists only wide, where its middle stands across the upright picture (0 left, 1 right); word: what stands on it.
window.CUTS = [
  { at: 0.0, shot: 'car_hook', from: 1, push: [1, 1], word: 'l4' },
  { at: 1.5, shot: 'car_pass', from: 7 },
  { at: 2.0, shot: 'car_mass', from: 24, word: 'Train.' },
  // the same field of 4,096 robots before its training and after 64 minutes of it
  { at: 2.5, shot: 'field_0', from: 12, word: 'Train.' },
  { at: 2.75, shot: 'field_64', from: 1, push: [1, 1], word: 'Train.' },
  { at: 3.0, shot: 'ch_low', from: 1, word: 'Infer.' },
  { at: 3.5, shot: 'pa_build', from: 1, word: 'Infer.', ink: true },
  { at: 4.0, shot: 'ro_walk', from: 1, word: 'Simulate.' },
  { at: 4.5, shot: 'ro_close', from: 1, word: 'Simulate.' },
  { at: 5.0, shot: 'yosemite', from: 1, rate: 2, word: 'Render.', grade: 'brightness(0.82) contrast(1.3) saturate(1.45)' },
  { at: 5.5, shot: 'pa_wall', from: 1, word: 'Render.' },
  { at: 6.0, shot: 'quake_a', from: 4, grade: 'brightness(1.5) contrast(1.05) saturate(1.2)', word: 'Play.' },
  { at: 6.5, shot: 'ink_fall', from: 1, word: 'Play.' },
  { at: 7.0, shot: 'car_kerb', from: 6 },
  { at: 7.25, shot: 'ch_king', from: 10 },
  { at: 7.5, shot: 'ro_sun', from: 1 },
  { at: 7.75, shot: 'mz_catch', from: 12 },
  // the drop: in the order in which the light changes least often (scripts/inside/order.py of the research folder; check.py counts it)
  { at: 8.0, shot: 'ro_field', from: 1 },
  { at: 8.5, shot: 'ch_fly', from: 1, grade: 'brightness(0.88)' },
  { at: 9.0, shot: 'pa_turn', from: 10 },
  { at: 9.25, shot: 'mz_chase', from: 6 },
  { at: 9.5, shot: 'quake_b', from: 14, grade: 'brightness(1.25) contrast(1.05) saturate(1.2)' },
  { at: 9.75, shot: 'car_smoke', from: 8, grade: 'brightness(0.93)' },
  { at: 10.0, shot: 'ch_out', from: 4 },
  { at: 10.25, shot: 'yosemite', from: 81, rate: 2, grade: 'brightness(0.82) contrast(1.3) saturate(1.45)' },
  { at: 10.5, shot: 'car_top', from: 6 },
  { at: 10.75, shot: 'ink_jump', from: 1 },
  { at: 11.0, shot: 'nine', from: 1, push: [1, 1], grade: 'brightness(0.9) contrast(1.12) saturate(1.2)' },
  { at: 11.5, shot: 'ro_foot', from: 1 },
  { at: 11.75, shot: 'car_line', from: 30, grade: 'brightness(0.88)' },
  { at: 12.0, shot: 'quake_c', from: 5, grade: 'brightness(1.5) contrast(1.05) saturate(1.2)' },
  { at: 12.25, shot: 'mz_wall', from: 14 },
  // four quick steps towards one robot, an eighth of a second each
  { at: 12.5, shot: 'ro_down', from: 1, push: [1, 1] },
  { at: 12.625, shot: 'ro_front', from: 1, push: [1, 1] },
  { at: 12.75, shot: 'ro_close', from: 12, push: [1, 1] },
  { at: 12.875, shot: 'ro_face', from: 1, push: [1, 1] },
  { at: 13.0 },
];
window.TIMES = { now: 0.5, best: 13.0, agents: 14.0, card: 15.0, stop: 20.0 };
