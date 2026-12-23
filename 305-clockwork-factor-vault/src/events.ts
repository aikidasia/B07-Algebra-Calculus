import EventEmitter from 'eventemitter3';

export interface VaultEvents {
  'gear:kick': (direction: 1 | -1, strength?: number) => void;
  'gear:jam': (durationSec: number) => void;
  'gear:clearJam': () => void;
  'vault:unlock': () => void;
  'vault:close': () => void;
  'vault:victory': () => void;
  'audio:sfx': (key: string, opts?: { rate?: number; jitter?: number; volume?: number }) => void;
}

export const vaultBus = new EventEmitter<VaultEvents>();
