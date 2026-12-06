export interface Point { x: number; y: number }

export interface DancePose {
  H: number; tl: number; hd: number; px: number;
  a1: number; e1: number; a2: number; e2: number;
  f1x: number; f1h: number; fa1: number;
  f2x: number; f2h: number; fa2: number;
}

type JointName = 'pel' | 'neck' | 'sh' | 'head' | 'eN' | 'wN' | 'eF' | 'wF' | 'kN' | 'aN' | 'kF' | 'aF';
export type Rig = Record<JointName | 'fdN' | 'fdF', Point> & { dir: number };

const TORSO_LENGTH = 62;
const THIGH_LENGTH = 51;
const SHIN_LENGTH = 49;
const UPPER_ARM_LENGTH = 35.5;
const FOREARM_LENGTH = 31;
const NECK_HEIGHT = 20;
const ANKLE_HEIGHT = 7.5;
const LEG_SCALE = (THIGH_LENGTH + SHIN_LENGTH) / 90;

const home: DancePose = {
  H: 82, tl: 2, hd: 1, px: 0,
  a1: 20, e1: 44, a2: 12, e2: 42,
  f1x: 19, f1h: 0, fa1: 0,
  f2x: -19, f2h: 0, fa2: 0,
};
const danceRate = 1.18;
const danceDuration = 2.8;
const frames: readonly (readonly [number, DancePose])[] = [
  [0, home],
  [.20, { H: 77, tl: -11, hd: -5, px: -4, a1: 44, e1: 52, a2: 7, e2: 55, f1x: 17, f1h: 0, fa1: 0, f2x: -27, f2h: 0, fa2: 0 }],
  [.46, { H: 83, tl: 6, hd: 4, px: 3, a1: 72, e1: 32, a2: 31, e2: 56, f1x: 38, f1h: 17, fa1: 0, f2x: -24, f2h: 0, fa2: 0 }],
  [.72, { H: 76, tl: 17, hd: 8, px: 7, a1: 88, e1: 24, a2: 44, e2: 42, f1x: 40, f1h: 0, fa1: 0, f2x: -24, f2h: 0, fa2: 0 }],
  [1.02, { H: 81, tl: 8, hd: 2, px: 3, a1: 54, e1: 66, a2: 15, e2: 64, f1x: 34, f1h: 0, fa1: 0, f2x: 6, f2h: 14, fa2: 0 }],
  [1.34, { H: 77, tl: -14, hd: -8, px: -6, a1: 30, e1: 65, a2: 70, e2: 35, f1x: 6, f1h: 0, fa1: 0, f2x: -31, f2h: 0, fa2: 0 }],
  [1.64, { H: 83, tl: -4, hd: -3, px: 0, a1: 17, e1: 48, a2: 96, e2: 25, f1x: 25, f1h: 14, fa1: 0, f2x: -30, f2h: 0, fa2: 0 }],
  [1.95, { H: 75, tl: 14, hd: 7, px: 6, a1: 72, e1: 40, a2: 42, e2: 50, f1x: 39, f1h: 0, fa1: 0, f2x: -23, f2h: 0, fa2: 0 }],
  [2.27, { H: 82, tl: -7, hd: -4, px: 0, a1: 38, e1: 55, a2: 57, e2: 38, f1x: 18, f1h: 0, fa1: 0, f2x: 4, f2h: 12, fa2: 0 }],
  [2.56, { H: 79, tl: 4, hd: 1, px: 0, a1: 31, e1: 42, a2: 20, e2: 45, f1x: 25, f1h: 0, fa1: 0, f2x: -21, f2h: 0, fa2: 0 }],
  [danceDuration, home],
];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
const radians = (degrees: number) => degrees * Math.PI / 180;
const ease = (value: number) => {
  const clamped = clamp(value, 0, 1);
  return clamped * clamped * (3 - 2 * clamped);
};

export function poseAt(time: number): DancePose {
  const position = (time * danceRate) % danceDuration;
  for (let index = 1; index < frames.length; index += 1) {
    if (position > frames[index][0]) continue;
    const [fromTime, from] = frames[index - 1];
    const [toTime, to] = frames[index];
    const amount = ease((position - fromTime) / (toTime - fromTime));
    const result = {} as DancePose;
    (Object.keys(home) as (keyof DancePose)[]).forEach((key) => {
      result[key] = lerp(from[key], to[key], amount);
    });
    return result;
  }
  return home;
}

function addArm(joints: Record<JointName, Point>, side: 'N' | 'F', arm: number, elbowAngle: number) {
  const armAngle = radians(arm);
  const forearmAngle = armAngle + radians(elbowAngle);
  const elbow = {
    x: joints.sh.x + Math.sin(armAngle) * UPPER_ARM_LENGTH,
    y: joints.sh.y + Math.cos(armAngle) * UPPER_ARM_LENGTH,
  };
  joints[`e${side}`] = elbow;
  joints[`w${side}`] = {
    x: elbow.x + Math.sin(forearmAngle) * FOREARM_LENGTH,
    y: elbow.y + Math.cos(forearmAngle) * FOREARM_LENGTH,
  };
}

function addLeg(joints: Record<JointName, Point>, side: 'N' | 'F', footX: number, footHeight: number) {
  let dx = footX * LEG_SCALE - joints.pel.x;
  let dy = -(ANKLE_HEIGHT + footHeight * LEG_SCALE) - joints.pel.y;
  let length = Math.hypot(dx, dy);
  const maxLength = (THIGH_LENGTH + SHIN_LENGTH) * .998;
  const minLength = Math.abs(THIGH_LENGTH - SHIN_LENGTH) + 3;
  if (length > maxLength) { dx *= maxLength / length; dy *= maxLength / length; length = maxLength; }
  if (length < minLength) {
    if (length < .001) { dx = 1; dy = 0; length = 1; }
    dx *= minLength / length; dy *= minLength / length; length = minLength;
  }
  const cosine = (THIGH_LENGTH ** 2 + length ** 2 - SHIN_LENGTH ** 2) / (2 * THIGH_LENGTH * length);
  const angle = Math.atan2(dy, dx) - Math.acos(clamp(cosine, -1, 1));
  joints[`k${side}`] = {
    x: joints.pel.x + Math.cos(angle) * THIGH_LENGTH,
    y: joints.pel.y + Math.sin(angle) * THIGH_LENGTH,
  };
  joints[`a${side}`] = { x: joints.pel.x + dx, y: joints.pel.y + dy };
}

const jointNames: readonly JointName[] = ['pel', 'neck', 'sh', 'head', 'eN', 'wN', 'eF', 'wF', 'kN', 'aN', 'kF', 'aF'];
const jointRadius: Partial<Record<JointName, number>> = {
  head: 13, pel: 8.5, wN: 6, wF: 6, kN: 6.5, kF: 6.5,
  aN: 7.5, aF: 7.5, eN: 4.5, eF: 4.5, neck: 3.5,
};

export function computeRig(pose: DancePose, anchorX: number, baseY: number, scale: number, direction = -1): Rig {
  const joints = {} as Record<JointName, Point>;
  joints.pel = { x: pose.px * LEG_SCALE, y: -pose.H * LEG_SCALE };
  const torsoAngle = radians(pose.tl);
  joints.neck = {
    x: joints.pel.x + Math.sin(torsoAngle) * TORSO_LENGTH,
    y: joints.pel.y - Math.cos(torsoAngle) * TORSO_LENGTH,
  };
  joints.sh = { x: lerp(joints.pel.x, joints.neck.x, .93), y: lerp(joints.pel.y, joints.neck.y, .93) };
  const headAngle = radians(pose.hd);
  joints.head = {
    x: joints.neck.x + Math.sin(headAngle) * NECK_HEIGHT,
    y: joints.neck.y - Math.cos(headAngle) * NECK_HEIGHT,
  };
  addArm(joints, 'N', pose.a1, pose.e1);
  addArm(joints, 'F', pose.a2, pose.e2);
  addLeg(joints, 'N', pose.f1x, pose.f1h);
  addLeg(joints, 'F', pose.f2x, pose.f2h);

  let lowest = 0;
  Object.entries(jointRadius).forEach(([name, radius]) => {
    lowest = Math.max(lowest, joints[name as JointName].y + radius);
  });

  const rig = { dir: direction } as Rig;
  jointNames.forEach((name) => {
    rig[name] = {
      x: anchorX + joints[name].x * direction * scale,
      y: baseY + (joints[name].y - lowest) * scale,
    };
  });
  rig.fdN = { x: Math.cos(radians(pose.fa1)) * direction, y: Math.sin(radians(pose.fa1)) };
  rig.fdF = { x: Math.cos(radians(pose.fa2)) * direction, y: Math.sin(radians(pose.fa2)) };
  return rig;
}

export function pointBetween(from: Point, to: Point, amount: number): Point {
  return { x: lerp(from.x, to.x, amount), y: lerp(from.y, to.y, amount) };
}
