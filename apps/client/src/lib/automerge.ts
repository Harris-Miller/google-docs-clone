import { Repo } from "@automerge/automerge-repo";
import { BrowserWebSocketClientAdapter } from "@automerge/automerge-repo-network-websocket";
import { IndexedDBStorageAdapter } from "@automerge/automerge-repo-storage-indexeddb";

const wsUrl = import.meta.env.PUBLIC_WS_URL ?? "ws://localhost:3001";

export const repo = new Repo({
  storage: new IndexedDBStorageAdapter("google-docs-clone"),
  network: [new BrowserWebSocketClientAdapter(wsUrl)],
});
