import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import type { PeerStateView } from "@automerge/automerge-repo/slim";

export const presencePluginKey = new PluginKey<DecorationSet>("presence");

export type DocPresence = {
  cursor: {
    head: number;
    anchor: number;
    name: string;
    color: string;
  };
};

export function createSelectionPlugin(onSelectionChange: (from: number, to: number) => void) {
  let broadcastTimer: ReturnType<typeof setTimeout> | null = null;

  return new Plugin({
    view(view) {
      const scheduleBroadcast = () => {
        if (broadcastTimer) clearTimeout(broadcastTimer);
        broadcastTimer = setTimeout(() => {
          const { from, to } = view.state.selection;
          onSelectionChange(from, to);
        }, 50);
      };

      scheduleBroadcast();

      return {
        update(v, prevState) {
          if (!v.state.selection.eq(prevState.selection)) {
            scheduleBroadcast();
          }
        },
        destroy() {
          if (broadcastTimer) clearTimeout(broadcastTimer);
        },
      };
    },
  });
}

export function buildCursorDecorations(
  doc: Parameters<typeof DecorationSet.create>[0],
  peerStates: PeerStateView<DocPresence>,
  localPeerId: string,
): DecorationSet {
  const decorations: Decoration[] = [];

  for (const peer of Object.values(peerStates.value)) {
    if (peer.peerId === localPeerId) continue;

    const cursor = peer.value.cursor;
    if (!cursor) continue;

    const head = Math.min(cursor.head, doc.content.size);
    const anchor = Math.min(cursor.anchor, doc.content.size);
    const from = Math.min(head, anchor);
    const to = Math.max(head, anchor);

    decorations.push(
      Decoration.widget(head, () => {
        const el = document.createElement("span");
        el.className = "remote-cursor";
        el.style.borderLeft = `2px solid ${cursor.color}`;
        el.style.marginLeft = "-1px";
        el.style.pointerEvents = "none";
        el.style.position = "relative";
        el.style.height = "1.2em";
        el.style.display = "inline-block";

        const label = document.createElement("span");
        label.textContent = cursor.name;
        label.style.position = "absolute";
        label.style.top = "-1.4em";
        label.style.left = "0";
        label.style.fontSize = "11px";
        label.style.background = cursor.color;
        label.style.color = "#fff";
        label.style.padding = "1px 4px";
        label.style.borderRadius = "3px";
        label.style.whiteSpace = "nowrap";
        label.style.zIndex = "10";
        el.appendChild(label);

        return el;
      }),
    );

    if (from !== to) {
      decorations.push(
        Decoration.inline(from, to, {
          style: `background-color: ${cursor.color}33`,
        }),
      );
    }
  }

  return DecorationSet.create(doc, decorations);
}

export function createPresenceDecorationsPlugin() {
  return new Plugin({
    key: presencePluginKey,
    state: {
      init() {
        return DecorationSet.empty;
      },
      apply(tr, set) {
        const meta = tr.getMeta(presencePluginKey);
        if (meta) return meta as DecorationSet;
        return set.map(tr.mapping, tr.doc);
      },
    },
    props: {
      decorations(state) {
        return presencePluginKey.getState(state);
      },
    },
  });
}
