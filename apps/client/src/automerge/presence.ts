const COLORS = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#4db6ac', '#f06292', '#aed581'];

const NAMES = [
  'Anonymous Otter',
  'Anonymous Fox',
  'Anonymous Bear',
  'Anonymous Owl',
  'Anonymous Cat',
  'Anonymous Wolf',
];

const randomItem = <T>(items: T[]): T => {
  return items[Math.floor(Math.random() * items.length)]!;
};

export interface PeerIdentity {
  color: string;
  name: string;
  peerId: string;
}

export const getOrCreatePeerIdentity = (): PeerIdentity => {
  const stored = sessionStorage.getItem('peer-identity');
  if (stored != null) {
    return JSON.parse(stored) as PeerIdentity;
  }

  const identity: PeerIdentity = {
    color: randomItem(COLORS),
    name: randomItem(NAMES),
    peerId: crypto.randomUUID(),
  };
  sessionStorage.setItem('peer-identity', JSON.stringify(identity));
  return identity;
};
