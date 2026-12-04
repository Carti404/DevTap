import { z } from 'zod';

const decimalString = z.string().max(80).regex(/^\d+(\.\d+)?([eE][+-]?\d+)?$/);
const smallInt = z.number().int().min(0).max(1_000_000);
const timestamp = z.number().int().min(0).max(4_102_444_800_000);
const keycap = z.enum(['code', 'prompt', 'coffee', 'braces', 'bug', 'duck', 'cloud', 'bolt']);
const nodeStatus = z.enum(['ok', 'idle', 'down', 'locked']);
const isoDate = z.string().max(40).refine((value) => Number.isFinite(Date.parse(value)));

const projectLayer = z.object({
  progress: smallInt.max(1000),
  status: z.enum(['locked', 'active', 'complete']),
}).strict().refine((layer) => {
  if (layer.status === 'complete') return layer.progress === 1000;
  if (layer.status === 'active') return layer.progress < 1000;
  return layer.progress === 0;
});
const project = z.object({
  activeLayer: z.enum(['frontend', 'backend', 'database', 'cicd']),
  layers: z.object({
    frontend: projectLayer,
    backend: projectLayer,
    database: projectLayer,
    cicd: projectLayer,
  }).strict(),
}).strict();

export const gameSnapshotSchema = z.object({
  coins: decimalString,
  btc: decimalString,
  xp: decimalString,
  comboCount: smallInt.max(100_000),
  comboExpiresAt: timestamp,
  upgradeLevels: z.object({
    'tap-power': smallInt.max(60),
    'passive-income': smallInt.max(60),
    critical: smallInt.max(60),
    'offline-time': smallInt.max(60),
    'auto-script': smallInt.max(20),
  }).strict(),
  nodes: z.object({
    core: nodeStatus,
    dev: nodeStatus,
    qa: nodeStatus,
    staging: nodeStatus,
    prod: nodeStatus,
  }).strict(),
  ownedKeys: z.array(keycap).max(8),
  equippedKeys: z.tuple([keycap, keycap]),
  stats: z.object({
    taps: smallInt,
    crits: smallInt,
    bugsFixed: smallInt,
    bestCombo: smallInt.max(100_000),
    round: smallInt.max(10_000),
    offlineMinutes: smallInt.max(100_000),
  }).strict(),
  bug: z.object({
    hp: smallInt.max(100_000),
    maxHp: smallInt.max(100_000),
    expiresAt: timestamp,
    variant: z.enum(['mite', 'beetle', 'worm']).optional(),
  }).strict().nullable(),
  nextBugAt: timestamp,
  project: project.optional(),
}).strict().refine((snapshot) => snapshot.ownedKeys.length === new Set(snapshot.ownedKeys).size);

export const saveEnvelopeSchema = z.object({
  version: z.literal(1),
  savedAt: isoDate,
  ownerId: z.string().uuid(),
  data: gameSnapshotSchema,
}).strict();

export type GameSnapshotPayload = z.infer<typeof gameSnapshotSchema>;
export type SaveEnvelopePayload = z.infer<typeof saveEnvelopeSchema>;
