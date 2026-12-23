import EventEmitter from 'eventemitter3';
import type { AbilityId, GameSnapshot } from './types';

export interface RefineryEvents {
  'state-changed': (snapshot: GameSnapshot) => void;
  'banner-message': (payload: { text: string; tone: 'info' | 'surge' | 'freeze' | 'shield'; durationMs?: number }) => void;
  'start-shift': () => void;
  'restart-shift': () => void;
  'apply-factor': (payload: { square: number; screenX?: number; screenY?: number }) => void;
  'trigger-ability': (ability: AbilityId) => void;
}

export const bus = new EventEmitter<RefineryEvents>();
