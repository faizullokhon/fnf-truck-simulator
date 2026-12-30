export type Lang = 'en' | 'ru';
/** English / Russian pair. */
export type T = readonly [en: string, ru: string];

export type SystemId =
  | 'engine' | 'cooling' | 'fuel' | 'intake' | 'electrical' | 'steering' | 'brakes' | 'suspension'
  | 'driveline' | 'aftertreatment' | 'wheels' | 'coupling' | 'cabin' | 'body' | 'trailer';
/** What stands on the floor: the tractor, or the 53 ft trailer on its own. */
export type Rig = 'truck' | 'trailer';

/** v = location confirmed in a manufacturer manual, r = representative, s = simplified geometry. */
export type Status = 'v' | 'r' | 's';

export interface Component {
  id: string;
  sys: SystemId;
  status: Status;
  /** Position or presence depends on how the truck was ordered. */
  config: boolean;
  family: FamilyId;
  name: T;
  mechanic: string;
  driver: string;
  location: T;
  purpose: T;
  how: T;
  fail: T;
  symptoms: T[];
  causes: T[];
  related: string[];
  lamps: LampId[];
}

export type FamilyId =
  | 'oil' | 'coolant' | 'charging' | 'starting' | 'wiring' | 'fuel' | 'intake' | 'exhaust' | 'def' | 'air'
  | 'suspension' | 'steering' | 'driveline' | 'trans' | 'wheelend' | 'tire' | 'coupling' | 'cabin' | 'body';

export interface Family {
  driver: T[];
  shop: T[];
  safety: T[];
}

export type LampId =
  | 'cel' | 'stop' | 'mil' | 'oil' | 'coolant-temp' | 'coolant-low' | 'battery' | 'air' | 'brake' | 'abs'
  | 'def' | 'dpf' | 'hest' | 'fuel' | 'water-fuel' | 'trans';

export interface Lamp { color: 'amber' | 'red'; label: string; name: T; meaning: T }

/** One mesh node of the 3D model, written by blender/build.py. */
export interface PartNode {
  n: string; id: string; inst: string; grp: string; ex: [number, number, number]; asm: string; int: 0 | 1; tri: number; p: [number, number, number];
}

export type V3 = readonly [number, number, number];
