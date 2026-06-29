import { Repo } from '@automerge/automerge-repo';
import { NodeWSServerAdapter } from '@automerge/automerge-repo-network-websocket';
import { NodeFSStorageAdapter } from '@automerge/automerge-repo-storage-nodefs';
import type { WebSocketServer } from 'ws';

import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

let repo: null | Repo = null;

export const getRepo = async (wss: WebSocketServer): Promise<Repo> => {
  if (repo) return repo;

  const dataDir = process.env.AUTOMERGE_DATA_DIR ?? join(process.cwd(), '.automerge-data');
  await mkdir(dataDir, { recursive: true });

  // repo is a Singleton and this is intentional
  // eslint-disable-next-line require-atomic-updates
  repo = new Repo({
    network: [new NodeWSServerAdapter(wss as ConstructorParameters<typeof NodeWSServerAdapter>[0])],
    storage: new NodeFSStorageAdapter(dataDir),
  });

  return repo;
};

export const createAutomergeDocument = async (wss: WebSocketServer): Promise<string> => {
  const automergeRepo = await getRepo(wss);
  const handle = automergeRepo.create<{ text: string }>({ text: '' });
  await handle.whenReady();
  return handle.url;
};
