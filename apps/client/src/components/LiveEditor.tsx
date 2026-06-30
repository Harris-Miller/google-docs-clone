import type { AutomergeUrl, DocHandle } from '@automerge/automerge-repo';
import { useDocHandle, usePresence, useRepo } from '@automerge/automerge-repo-react-hooks';
import { init } from '@automerge/prosemirror';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { exampleSetup } from 'prosemirror-example-setup';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { FC } from 'react';

import { getOrCreatePeerIdentity } from '../automerge/presence';

import {
  buildCursorDecorations,
  createPresenceDecorationsPlugin,
  createSelectionPlugin,
  presencePluginKey,
} from './presencePlugin';
import type { DocPresence } from './presencePlugin';
import { prosemirrorEditorSx } from './prosemirrorTheme';

import 'prosemirror-example-setup/style/style.css';
import 'prosemirror-menu/style/menu.css';
import 'prosemirror-view/style/prosemirror.css';
import './editor.css';

const LiveEditorInner: FC<{ handle: DocHandle<{ text: string }>; title: string }> = ({ handle, title }) => {
  const editorRoot = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const repo = useRepo();
  const identity = useMemo(() => getOrCreatePeerIdentity(), []);

  const initialPresence = useMemo<DocPresence>(
    () => ({
      cursor: { anchor: 0, color: identity.color, head: 0, name: identity.name },
    }),
    [identity],
  );

  const { peerStates, update } = usePresence<DocPresence>({
    handle,
    initialState: initialPresence,
  });

  const onSelectionChange = useCallback(
    (from: number, to: number) => {
      update('cursor', {
        anchor: from,
        color: identity.color,
        head: to,
        name: identity.name,
      });
    },
    [update, identity],
  );

  useEffect(() => {
    if (!editorRoot.current || !handle.isReady() || viewRef.current) {
      // for consistent return type
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      return () => {};
    }

    const { plugin: automergePlugin, pmDoc: doc, schema } = init(handle, ['text']);
    const plugins = exampleSetup({ schema });
    plugins.push(automergePlugin);
    plugins.push(createSelectionPlugin(onSelectionChange));
    plugins.push(createPresenceDecorationsPlugin());

    const view = new EditorView(editorRoot.current, {
      state: EditorState.create({ doc, plugins, schema }),
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [handle, onSelectionChange]);

  useEffect(() => {
    const view = viewRef.current;
    if (view == null) return;

    const decorations = buildCursorDecorations(view.state.doc, peerStates, repo.peerId);
    const tr = view.state.tr.setMeta(presencePluginKey, decorations);
    view.dispatch(tr);
  }, [peerStates, repo.peerId]);

  return (
    <Paper
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '70vh',
      }}
    >
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, py: 2 }}>
        <Typography variant="h5">{title}</Typography>
        <Typography color="text.secondary" variant="caption">
          Editing as {identity.name}
        </Typography>
      </Box>
      <Box
        className="prosemirror-editor"
        ref={editorRoot}
        sx={theme => ({
          flex: 1,
          px: 2,
          py: 1,
          ...prosemirrorEditorSx(theme),
        })}
      />
    </Paper>
  );
};

interface LiveEditorProps {
  automergeUrl: AutomergeUrl;
  title: string;
}

export const LiveEditor: FC<LiveEditorProps> = ({ automergeUrl, title }) => {
  const handle = useDocHandle<{ text: string }>(automergeUrl);

  // strictly do `handle == null` for type narrowing
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare
  if (handle == null || handle.isReady() === false) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return <LiveEditorInner handle={handle} title={title} />;
};
