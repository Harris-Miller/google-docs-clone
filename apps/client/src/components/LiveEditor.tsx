import { init } from "@automerge/prosemirror";
import type { DocHandle } from "@automerge/automerge-repo";
import { useDocHandle, usePresence, useRepo } from "@automerge/automerge-repo-react-hooks";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { exampleSetup } from "prosemirror-example-setup";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import {
  buildCursorDecorations,
  createPresenceDecorationsPlugin,
  createSelectionPlugin,
  presencePluginKey,
  type DocPresence,
} from "./presencePlugin";
import { getOrCreatePeerIdentity } from "../lib/presence";
import "prosemirror-example-setup/style/style.css";
import "prosemirror-menu/style/menu.css";
import "prosemirror-view/style/prosemirror.css";
import "./editor.css";

interface LiveEditorProps {
  automergeUrl: string;
  title: string;
}

export function LiveEditor({ automergeUrl, title }: LiveEditorProps) {
  const handle = useDocHandle<{ text: string }>(automergeUrl);

  if (!handle?.isReady()) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return <LiveEditorInner handle={handle} title={title} />;
}

function LiveEditorInner({
  handle,
  title,
}: {
  handle: DocHandle<{ text: string }>;
  title: string;
}) {
  const editorRoot = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const repo = useRepo();
  const identity = useMemo(() => getOrCreatePeerIdentity(), []);

  const initialPresence = useMemo<DocPresence>(
    () => ({
      cursor: { head: 0, anchor: 0, name: identity.name, color: identity.color },
    }),
    [identity],
  );

  const { peerStates, update } = usePresence<DocPresence>({
    handle,
    initialState: initialPresence,
  });

  const onSelectionChange = useCallback(
    (from: number, to: number) => {
      update("cursor", {
        head: to,
        anchor: from,
        name: identity.name,
        color: identity.color,
      });
    },
    [update, identity],
  );

  useEffect(() => {
    if (!editorRoot.current || !handle?.isReady() || viewRef.current) return;

    const { pmDoc: doc, schema, plugin: automergePlugin } = init(handle, ["text"]);
    const plugins = exampleSetup({ schema });
    plugins.push(automergePlugin);
    plugins.push(createSelectionPlugin(onSelectionChange));
    plugins.push(createPresenceDecorationsPlugin());

    const view = new EditorView(editorRoot.current, {
      state: EditorState.create({ schema, plugins, doc }),
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [handle, onSelectionChange]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !handle) return;

    const decorations = buildCursorDecorations(view.state.doc, peerStates, repo.peerId);
    const tr = view.state.tr.setMeta(presencePluginKey, decorations);
    view.dispatch(tr);
  }, [peerStates, repo.peerId]);

  return (
    <Paper
      elevation={0}
      sx={{
        border: 1,
        borderColor: "divider",
        minHeight: "70vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h5">{title}</Typography>
        <Typography variant="caption" color="text.secondary">
          Editing as {identity.name}
        </Typography>
      </Box>
      <Box ref={editorRoot} className="prosemirror-editor" sx={{ flex: 1, px: 2, py: 1 }} />
    </Paper>
  );
}
