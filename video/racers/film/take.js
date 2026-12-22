// What the film says and shows. The recut (22 December 2026): the desktop is the subject, the race is the example.
// How each number was measured, and which picture was made where: the research folder's racers/README.md.
window.TAKE = {
  words: {
    hook: ['A full | GPU desktop', 'for $1 an hour.'], hook2: ['Train | your model', 'and watch it race.'],
    ask: 'One ask | to an agent.', prompt: 'Teach four cars | to race each other.',
    own: 'Its own | GPU desktop.', trains: 'Trains and renders | on the same GPU.',
    mass: ['32,768 cars.', 'One GPU.'],
    grid: ['Every frame | drawn', 'by its GPU.'],
    built: 'The agent | built all of it.',
    end: ['Full GPU desktops', 'for reinforcement | learning'],
  },
  hook: { name: 'hook', frames: 270 },
  desk: { name: 'desk2', live: [806, 36, 1106], frames: 360 },
  mass: { name: 'mass', frames: 240 },
  specs: [                                     // [the word, the shot, its frames]: what every T4 desktop is
    { word: 'NVIDIA T4', name: 'style_attacker', frames: 62 },
    { word: '8 vCPUs', name: 'style_inside', frames: 62 },
    { word: '16 GB memory', name: 'style_pack', frames: 62 },
    { word: 'Full Linux', name: 'style_smooth', frames: 62 },
  ],
  race: [
    { name: 'grid', beat: 40, frames: 120 },
    { name: 'race1', beat: 44, frames: 62 },
    { name: 'race3', beat: 46, frames: 150 },
    { name: 'finish', beat: 51, frames: 150 },
  ],
  line: window.SHOT.line - window.SHOT.finish, // the winner crosses the line so many seconds into the last shot
  // One GPU, 8 vCPU (4 of Modal's cores), 16 GB, all of it reserved, an hour: modal.com/pricing, 22 December 2026:
  // (0.000150 + 4 x 0.00003942 + 16 x 0.00000667) x 3600 = 1.49. A T4 desktop of ours is $1.00, all included.
  price: { modal: 1.49, fluid: 1.0, less: '33%' },
};
