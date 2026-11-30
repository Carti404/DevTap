import Decimal from 'decimal.js';
import { KEYCAPS, type KeycapId, type Rarity } from '../../core/catalog/keycaps.catalog';
import { NETWORK_NODES } from '../../core/catalog/network.catalog';
import { PACKS } from '../../core/catalog/shop.catalog';
import type { GameLogic, LogicResult } from './gameLogic';
import { costOf, upgradeDef } from './starterRules';

const RARITY_ODDS: Record<'legendary' | 'basic', [Rarity, number][]> = {
  legendary: [['legendary', 0.35], ['rare', 0.65]],
  basic: [['rare', 0.3], ['common', 0.7]],
};

function pickRarity(table: [Rarity, number][], roll: number): Rarity {
  let acc = 0;
  for (const [rarity, odds] of table) {
    acc += odds;
    if (roll < acc) return rarity;
  }
  return table[table.length - 1][0];
}

type Purchases = Pick<GameLogic, 'buyUpgrade' | 'buyNode' | 'openPack' | 'equipKey' | 'nodeCost'>;

/** Compras provisionales: validan fondos/estado y devuelven parche + eventos. */
export const starterPurchases: Purchases = {
  buyUpgrade(state, id): LogicResult {
    const level = state.upgradeLevels[id];
    if (level >= upgradeDef(id).maxLevel) return { patch: {}, events: [{ type: 'denied', kind: 'upgrade', id, reason: 'max' }] };
    const cost = costOf(state, id);
    if (state.coins.lt(cost)) return { patch: {}, events: [{ type: 'denied', kind: 'upgrade', id, reason: 'funds' }] };
    return {
      patch: { coins: state.coins.minus(cost), upgradeLevels: { ...state.upgradeLevels, [id]: level + 1 } },
      events: [{ type: 'purchase', kind: 'upgrade', id, cost }],
    };
  },

  nodeCost(_state, id) {
    return new Decimal(NETWORK_NODES.find((n) => n.id === id)?.baseCost ?? 0);
  },

  buyNode(state, id): LogicResult {
    const def = NETWORK_NODES.find((n) => n.id === id);
    const parentOk = !def?.parent || state.nodes[def.parent] === 'ok';
    if (!def || state.nodes[id] !== 'locked' || !parentOk) {
      return { patch: {}, events: [{ type: 'denied', kind: 'node', id, reason: 'locked' }] };
    }
    const cost = new Decimal(def.baseCost);
    if (state.coins.lt(cost)) return { patch: {}, events: [{ type: 'denied', kind: 'node', id, reason: 'funds' }] };
    return {
      patch: { coins: state.coins.minus(cost), nodes: { ...state.nodes, [id]: 'ok' } },
      events: [{ type: 'purchase', kind: 'node', id, cost }, { type: 'nodeOnline', id }],
    };
  },

  openPack(state, id, ctx): LogicResult {
    const pack = PACKS.find((p) => p.id === id);
    if (!pack) return { patch: {}, events: [] };
    const cost = new Decimal(pack.cost);
    const wallet = pack.currency === 'btc' ? state.btc : state.coins;
    if (wallet.lt(cost)) return { patch: {}, events: [{ type: 'denied', kind: 'pack', id, reason: 'funds' }] };
    const rarity = pickRarity(RARITY_ODDS[id], ctx.random());
    const pool = KEYCAPS.filter((k) => k.rarity === rarity);
    const key = pool[Math.floor(ctx.random() * pool.length)] ?? KEYCAPS[0];
    const isNew = !state.ownedKeys.includes(key.id);
    const spent = pack.currency === 'btc' ? { btc: state.btc.minus(cost) } : { coins: state.coins.minus(cost) };
    return {
      patch: { ...spent, ownedKeys: isNew ? [...state.ownedKeys, key.id] : state.ownedKeys },
      events: [{ type: 'purchase', kind: 'pack', id, cost }, { type: 'packOpened', keyId: key.id, rarity, isNew }],
    };
  },

  equipKey(state, keyId: KeycapId): LogicResult {
    if (!state.ownedKeys.includes(keyId) || state.equippedKeys.includes(keyId)) return { patch: {}, events: [] };
    return {
      patch: { equippedKeys: [state.equippedKeys[1], keyId] },
      events: [{ type: 'equip', keyId, slot: 1 }],
    };
  },
};
