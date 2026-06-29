import { Repo } from '@automerge/automerge-repo';
import { BrowserWebSocketClientAdapter } from '@automerge/automerge-repo-network-websocket';
import { IndexedDBStorageAdapter } from '@automerge/automerge-repo-storage-indexeddb';

export const repo = new Repo({
  network: [new BrowserWebSocketClientAdapter(`ws://${window.location.host}`)],
  storage: new IndexedDBStorageAdapter('google-docs-clone'),
});
