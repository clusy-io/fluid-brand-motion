// What the film states and shows, from the run itself (the research folder's racers/README.md says how each number was measured).
window.TAKE = {
  wave: { trained_s: 66, frames: 490, focus0: [0.46, 0.7, 1.0], focus1: [0.62, 0.7, 1.0] },
  desk: { live: [716, 36, 1196], frames: 300 },
  words: {
    wave: '32,768 cars',
    desk: 'Training and live 3D on one GPU',
    years: '4 drivers trained at once', years2: '15 years of driving',
    won: 'Attacker wins', by: 'by 0.6 seconds', winner: 'attacker',
    end: 'reinforcement learning',
  },
  drivers: [
    { key: 'smooth', name: 'Smooth', reward: 'rewarded for calm steering', tag: '#ffffff', ink: '#301c8c' },
    { key: 'sideways', name: 'Drifter', reward: 'rewarded for sliding', tag: '#ff6a13', ink: '#ffffff' },
    { key: 'inside', name: 'Inside line', reward: 'rewarded for the inside edge', tag: '#b8a5ff', ink: '#1d0f5e' },
    { key: 'attacker', name: 'Attacker', reward: 'rewarded for passing', tag: '#301c8c', ink: '#ffffff' },
  ],
  styles: [
    { key: 'sideways', name: 'style_sideways', beat: 24, frames: 120 },
    { key: 'inside', name: 'style_inside', beat: 28, frames: 120 },
    { key: 'smooth', name: 'style_smooth', beat: 32, frames: 120 },
    { key: 'attacker', name: 'style_attacker', beat: 36, frames: 120 },
  ],
  race: {
    laps: 3,
    shots: [                                             // board: the standings are shown; the change of the lead has no word on it
      { name: 'grid', beat: 40, frames: 120, t0: window.SHOT.grid, lap: 1 },
      { name: 'race1', beat: 44, frames: 120, t0: window.SHOT.race1, lap: 1, board: true },
      { name: 'race3', beat: 48, frames: 178, t0: window.SHOT.race3, lap: 1 },
      { name: 'race4', beat: 54, frames: 120, t0: window.SHOT.race4, lap: 3, board: true },
      { name: 'finish', beat: 58, frames: 260, t0: window.SHOT.finish, lap: 3 },
    ],
    line: window.SHOT.line, gap: window.SHOT.gap,       // the winner's time, and how long after it the next one crosses
    order: window.BOARD.order, gaps: window.BOARD.gaps,
  },
};
