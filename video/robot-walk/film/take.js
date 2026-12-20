// Made by assets.py from the measured take. Do not edit: run the take again and make it again.
window.TAKE = {
 "task": "Mjlab-Velocity-Flat-Unitree-G1",
 "envs": 4096,
 "steps_per_s": 38255,
 "usd_per_hour": 1.0,
 "fork": {
  "iteration": 327,
  "answer_s": 5.61,
  "all_running_s": 27.34,
  "source_went_on_s": 6.09,
  "all_went_on_s": 61.73
 },
 "end_iteration": 1500,
 "trunk_s": 807.3,
 "run_s": 3819.1,
 "swarm_s": 4014.6,
 "one_gpu_s": 27914,
 "one_gpu_scratch_s": 34372,
 "sandbox_seconds": 28600,
 "usd": 7.94,
 "stages": [
  {
   "it": 300,
   "at_s": 731.6,
   "from": 3,
   "pictures": 38
  },
  {
   "it": 600,
   "at_s": 1516.3,
   "from": 3,
   "pictures": 38
  },
  {
   "it": 800,
   "at_s": 2028.5,
   "from": 3,
   "pictures": 38
  },
  {
   "it": 1000,
   "at_s": 2555.0,
   "from": 3,
   "pictures": 38
  },
  {
   "it": 1500,
   "at_s": 3819.1,
   "from": 3,
   "pictures": 38
  }
 ],
 "winner": 0,
 "final": {
  "it": 1500,
  "pictures": 250,
  "from": 60,
  "went_m": 9.033,
  "seconds": 10.0,
  "speed_m_s": 0.9
 },
 "trio": {
  "sets": [
   [
    0,
    3,
    4
   ],
   [
    8,
    2,
    6
   ]
  ],
  "from": 60,
  "pictures": 76
 },
 "hero": {
  "fps": 24,
  "pictures": 336,
  "desk_at_s": 1.0,
  "job_at_s": 6.0
 },
 "tiles": [
  {
   "tile": 0,
   "name": "tracking x2",
   "idea": "follow the commanded velocity twice as hard",
   "weights": {
    "track_linear_velocity": 4.0,
    "track_angular_velocity": 4.0
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 4.032,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 4.969,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 5.267,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 5.265,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 5.265,
    "upright_s": 6.0,
    "speed_m_s": 0.88
   },
   "end_at_s": 3918.6
  },
  {
   "tile": 1,
   "name": "smooth actions",
   "idea": "four times the penalty on jerky actions",
   "weights": {
    "action_rate_l2": -0.4
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.036,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 0.039,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 0.035,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 0.068,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 0.068,
    "upright_s": 6.0,
    "speed_m_s": 0.01
   },
   "end_at_s": 3932.8
  },
  {
   "tile": 2,
   "name": "foot placement",
   "idea": "stricter foot clearance and swing height",
   "weights": {
    "foot_clearance": -4.0,
    "foot_swing_height": -1.0
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.042,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 0.056,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 0.172,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 4.917,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 4.917,
    "upright_s": 6.0,
    "speed_m_s": 0.82
   },
   "end_at_s": 3870.7
  },
  {
   "tile": 3,
   "name": "air time",
   "idea": "a reward for time each foot spends in the air",
   "weights": {
    "air_time": 0.5
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 2.287,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 4.772,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 5.154,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 5.411,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 5.411,
    "upright_s": 6.0,
    "speed_m_s": 0.9
   },
   "end_at_s": 3830.5
  },
  {
   "tile": 4,
   "name": "loose posture",
   "idea": "a third of the posture reward",
   "weights": {
    "pose": 0.3
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.152,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 4.283,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 4.887,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 5.285,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 5.285,
    "upright_s": 6.0,
    "speed_m_s": 0.88
   },
   "end_at_s": 3854.2
  },
  {
   "tile": 5,
   "name": "strict posture",
   "idea": "2.5 times the posture reward",
   "weights": {
    "pose": 2.5
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.131,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 4.517,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 4.496,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 4.656,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 4.656,
    "upright_s": 6.0,
    "speed_m_s": 0.78
   },
   "end_at_s": 4014.6
  },
  {
   "tile": 6,
   "name": "quiet body",
   "idea": "four times the penalty on torso spin and angular momentum",
   "weights": {
    "body_ang_vel": -0.2,
    "angular_momentum": -0.08
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.049,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 1.697,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 4.673,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 4.924,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 4.924,
    "upright_s": 6.0,
    "speed_m_s": 0.82
   },
   "end_at_s": 3906.7
  },
  {
   "tile": 7,
   "name": "soft feet",
   "idea": "five times the slip penalty, ten times the landing-force penalty",
   "weights": {
    "foot_slip": -0.5,
    "soft_landing": -0.0001
   },
   "source": false,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.065,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 4.194,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 4.438,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 4.965,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 4.965,
    "upright_s": 6.0,
    "speed_m_s": 0.83
   },
   "end_at_s": 3911.5
  },
  {
   "tile": 8,
   "name": "mjlab stock",
   "idea": "mjlab's own reward, unchanged",
   "weights": {},
   "source": true,
   "stages": [
    {
     "it": 300,
     "went_m": 0.043,
     "upright_s": 6.0
    },
    {
     "it": 600,
     "went_m": 0.126,
     "upright_s": 6.0
    },
    {
     "it": 800,
     "went_m": 4.466,
     "upright_s": 6.0
    },
    {
     "it": 1000,
     "went_m": 4.951,
     "upright_s": 6.0
    },
    {
     "it": 1500,
     "went_m": 5.046,
     "upright_s": 6.0
    }
   ],
   "last": {
    "it": 1500,
    "went_m": 5.046,
    "upright_s": 6.0,
    "speed_m_s": 0.84
   },
   "end_at_s": 3819.1
  }
 ]
};
