// G22: the battlefield waypoints in world coordinates at the design
// resolution, ordered entrance → exit. New maps mean new waypoint lists:
// movement (G23) and the band outline (G7) both derive from this data.
import type { PathPoint } from '../utils/path.js';

export const PATH_POINTS: PathPoint[] = [
  { x: 0, y: 140 },
  { x: 820, y: 140 },
  { x: 820, y: 260 },
  { x: 140, y: 260 },
  { x: 140, y: 380 },
  { x: 960, y: 380 },
];
