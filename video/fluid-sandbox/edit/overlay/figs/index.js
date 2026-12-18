import { what } from './what.js';
import { pause } from './pause.js';
import { uptime } from './uptime.js';
import { fork } from './fork.js';
import { time } from './time.js';
import { price } from './price.js';
import { uptimeLine } from './uptimeLine.js';
import { uptimeTimer } from './uptimeTimer.js';
import { uptimeNight } from './uptimeNight.js';

// One world: the sandbox machine, its monitor, and the robot arm it is training.
// uptimeLine / uptimeTimer / uptimeNight are studies for the no-expiry scene (swap=fig-uptime:<name>).
export const FIGS = { what, pause, uptime, fork, time, price, uptimeLine, uptimeTimer, uptimeNight };
