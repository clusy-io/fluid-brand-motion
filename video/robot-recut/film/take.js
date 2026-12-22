// What the film says and shows (22 December 2026). Where each number and each picture is from: the research folder's
// 2026-12-22_robot-film/README.md.
window.TAKE = {
  words: {
    hook: ['The fastest GPU VMs', 'for reinforcement learning.'], hook2: ['Train a robot', 'and watch it walk.'],
    own: 'A full GPU desktop.', trains: 'Trains and renders on the same GPU.', trains2: ['Trains and renders', 'on the same GPU.'],
    field: ['4,096 robots.', 'One GPU.'], minute: ['Minute 0', 'Minute 64'],
    fork: 'Fork it while it trains.', fork2: ['Fork it', 'while it trains.'],
    nine: ['Nine desktops.', 'Nine rewards.'],
    end: 'GPU desktops you can fork.', end2: ['GPU desktops', 'you can fork.'],
  },
  frames: { hook: 154, side: 154, fall: 233, walk: 238, foot: 61, arms: 61, back: 61, above: 61, lanes: 209, nine: 209, desk: 900 },
  desk: { live: [806, 36, 1106, 622], from: 218, fork: 600 },   // the live window's place in the recording; the first frame of each of its two uses
  specs: [['NVIDIA T4', 'foot'], ['8 vCPUs', 'arms'], ['16 GB memory', 'back'], ['Full Linux', 'above']],
  // the nine policies of the fork of 19 December, each with the one reward that was changed; the source in the middle
  nine: [['tracking x2', 0], ['smooth actions', 1], ['foot placement', 2], ['air time', 3], ['unchanged', 8], ['loose posture', 4], ['strict posture', 5], ['quiet body', 6], ['soft feet', 7]],
  // seconds until all nine were at iteration 1,500: one T4 doing them in turn (calculated), and the nine T4s (measured)
  time: { one: 27914, nine: 4015, times: '7x' },
};
