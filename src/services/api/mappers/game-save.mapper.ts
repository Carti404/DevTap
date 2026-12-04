import Decimal from 'decimal.js';
import { z } from 'zod';
import type { KeycapId } from '../../../core/catalog/keycaps.catalog';
import type { NodeId, NodeStatus } from '../../../core/catalog/network.catalog';
import type { UpgradeId } from '../../../core/catalog/upgrades.catalog';
import type { GameSaveDto, GameSnapshotDto } from '../../../contracts/dtos/save/game-save.dto';
import { PROJECT_LAYER_REQUIRED_WORK, createInitialProject } from '../../../core/project/project';
import type { GameSnapshot } from '../../../store/game.types';

const decimalString = z.string().max(80).regex(/^\d+(\.\d+)?([eE][+-]?\d+)?$/);
const smallInt = z.number().int().min(0).max(1_000_000);
const timestamp = z.number().int().min(0).max(4_102_444_800_000);
const keycap = z.enum(['code', 'prompt', 'coffee', 'braces', 'bug', 'duck', 'cloud', 'bolt']);
const nodeStatus = z.enum(['ok', 'idle', 'down', 'locked']);

const projectLayerSchema = z.object({
  progress: smallInt.max(PROJECT_LAYER_REQUIRED_WORK),
  status: z.enum(['locked', 'active', 'complete']),
}).strict().refine((layer) => {
  if (layer.status === 'complete') return layer.progress === PROJECT_LAYER_REQUIRED_WORK;
  if (layer.status === 'active') return layer.progress < PROJECT_LAYER_REQUIRED_WORK;
  return layer.progress === 0;
});
const projectSchema = z.object({
  activeLayer: z.enum(['frontend', 'backend', 'database', 'cicd']),
  layers: z.object({
    frontend: projectLayerSchema,
    backend: projectLayerSchema,
    database: projectLayerSchema,
    cicd: projectLayerSchema,
  }).strict(),
}).strict();

const snapshotSchema = z.object({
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
  nodes: z.object({ core: nodeStatus, dev: nodeStatus, qa: nodeStatus, staging: nodeStatus, prod: nodeStatus }).strict(),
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
  project: projectSchema.optional(),
  boostExpiresAt: timestamp.optional(),
  boostCooldownUntil: timestamp.optional(),
}).strict();

const envelopeSchema = z.object({ version: z.literal(1), savedAt: z.string(), ownerId: z.string().uuid().optional(), data: snapshotSchema }).strict();

/** Dominio → DTO transportable; los Decimal siempre viajan como string. */
export function serializeGameSnapshot(snapshot: GameSnapshot): GameSnapshotDto {
  return {
    coins: snapshot.coins.toString(),
    btc: snapshot.btc.toString(),
    xp: snapshot.xp.toString(),
    comboCount: snapshot.comboCount,
    comboExpiresAt: snapshot.comboExpiresAt,
    upgradeLevels: { ...snapshot.upgradeLevels },
    nodes: { ...snapshot.nodes },
    ownedKeys: [...snapshot.ownedKeys],
    equippedKeys: [snapshot.equippedKeys[0], snapshot.equippedKeys[1]],
    stats: { ...snapshot.stats },
    bug: snapshot.bug ? { ...snapshot.bug } : null,
    nextBugAt: snapshot.nextBugAt,
    project: {
      activeLayer: snapshot.project.activeLayer,
      layers: {
        frontend: { ...snapshot.project.layers.frontend },
        backend: { ...snapshot.project.layers.backend },
        database: { ...snapshot.project.layers.database },
        cicd: { ...snapshot.project.layers.cicd },
      },
    },
  };
}

type SnapshotPayload = z.infer<typeof snapshotSchema>;

function snapshotFromDto(dto: SnapshotPayload): GameSnapshot {
  return {
    coins: new Decimal(dto.coins),
    btc: new Decimal(dto.btc),
    xp: new Decimal(dto.xp),
    comboCount: dto.comboCount,
    comboExpiresAt: dto.comboExpiresAt,
    upgradeLevels: dto.upgradeLevels as Record<UpgradeId, number>,
    nodes: dto.nodes as Record<NodeId, NodeStatus>,
    ownedKeys: dto.ownedKeys as KeycapId[],
    equippedKeys: dto.equippedKeys as [KeycapId, KeycapId],
    stats: { ...dto.stats },
    bug: dto.bug ? { ...dto.bug } : null,
    nextBugAt: dto.nextBugAt,
    boostExpiresAt: dto.boostExpiresAt ?? 0,
    boostCooldownUntil: dto.boostCooldownUntil ?? 0,
    project: dto.project ? {
      activeLayer: dto.project.activeLayer,
      layers: {
        frontend: { ...dto.project.layers.frontend },
        backend: { ...dto.project.layers.backend },
        database: { ...dto.project.layers.database },
        cicd: { ...dto.project.layers.cicd },
      },
    } : createInitialProject(),
  };
}

/** DTO validado → dominio. Datos corruptos no se convierten en estado válido. */
export function parseGameSave(value: unknown): GameSnapshot | null {
  return parseGameSaveWithMetadata(value)?.snapshot ?? null;
}

export function parseGameSaveWithMetadata(value: unknown): { snapshot: GameSnapshot; savedAt: string } | null {
  const parsed = envelopeSchema.safeParse(value);
  const savedMs = parsed.success ? Date.parse(parsed.data.savedAt) : Number.NaN;
  if (!parsed.success || !Number.isFinite(savedMs) || savedMs < 0) return null;
  return { snapshot: snapshotFromDto(parsed.data.data), savedAt: parsed.data.savedAt };
}

export function serializeGameSave(snapshot: GameSnapshot, savedAt = new Date(), ownerId?: string): GameSaveDto {
  return { version: 1, savedAt: savedAt.toISOString(), ...(ownerId ? { ownerId } : {}), data: serializeGameSnapshot(snapshot) };
}

export function parseGameSaveEnvelope(value: unknown): GameSaveDto | null {
  const parsed = envelopeSchema.safeParse(value);
  return parsed.success ? parsed.data as GameSaveDto : null;
}
