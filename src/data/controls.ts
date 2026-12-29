// Typed keyboard and mobile touch control bindings and help labels.

export interface ControlHelpItem {
  keys: string;
  action: string;
  mode: 'foot' | 'drive' | 'both';
}

export const CONTROL_HELP: ControlHelpItem[] = [
  { keys: 'W A S D / Arrows', action: 'Move / Steer', mode: 'both' },
  { keys: 'Shift', action: 'Sprint (On Foot)', mode: 'foot' },
  { keys: 'Space', action: 'Jump / Handbrake', mode: 'both' },
  { keys: 'E', action: 'Enter / Exit Vehicle', mode: 'both' },
  { keys: 'F', action: 'Horn (Driving / Cattle)', mode: 'drive' },
  { keys: 'T', action: 'Taxi Mode (Auto / Car)', mode: 'drive' },
  { keys: 'M', action: 'Big Map / Waypoint', mode: 'both' },
  { keys: 'Mouse Drag / Scroll', action: 'Orbit / Zoom Camera', mode: 'both' },
  { keys: 'Esc', action: 'Pause Menu', mode: 'both' },
];
