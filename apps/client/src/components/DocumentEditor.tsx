import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Box, Button, Paper, TextField } from '@mui/material';
import type { Document } from '@repo/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { exampleSetup } from 'prosemirror-example-setup';
import { DOMParser, DOMSerializer } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';

import {
  documentQueryKeys,
  documentsQueryOptions,
  isDocumentVersionConflict,
  reloadDocumentMutationOptions,
  updateDocumentMutationOptions,
} from '../api/document';
import { socket } from '../api/socket';

import { prosemirrorEditorSx } from './prosemirrorTheme';

import 'prosemirror-example-setup/style/style.css';
import 'prosemirror-menu/style/menu.css';
import 'prosemirror-view/style/prosemirror.css';
import './editor.css';

const AUTO_SAVE_DELAY_MS = 2_000;

const parseContent = (html: string) => {
  if (!html) {
    return schema.node('doc', null, [schema.node('paragraph')]);
  }

  const dom = new window.DOMParser().parseFromString(html, 'text/html');
  return DOMParser.fromSchema(schema).parse(dom.body);
};

const serializeContent = (view: EditorView) => {
  const fragment = DOMSerializer.fromSchema(schema).serializeFragment(view.state.doc.content);
  const container = document.createElement('div');
  container.appendChild(fragment);
  return container.innerHTML;
};

interface DocumentEditorProps {
  documentId: string;
  initialContent: string;
  initialTitle: string;
  initialVersion: number;
}

export const DocumentEditor: FC<DocumentEditorProps> = ({
  documentId,
  initialContent,
  initialTitle,
  initialVersion,
}) => {
  const editorRoot = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const autoSaveTimerRef = useRef<null | ReturnType<typeof setTimeout>>(null);
  const titleRef = useRef(initialTitle);
  const savedContentRef = useRef(initialContent);
  const savedVersionRef = useRef(initialVersion);
  const hasVersionConflictRef = useRef(false);
  const scheduleAutoSaveRef = useRef<(() => void) | undefined>(undefined);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState(initialTitle);
  const [hasVersionConflict, setHasVersionConflict] = useState(false);

  const saveMutation = useMutation({
    ...updateDocumentMutationOptions(documentId),
    onError: error => {
      if (isDocumentVersionConflict(error)) {
        hasVersionConflictRef.current = true;
        setHasVersionConflict(true);
        saveMutation.reset();
      }
    },
    onSuccess: doc => {
      savedContentRef.current = doc.content;
      savedVersionRef.current = doc.version;
      titleRef.current = doc.title;
      setTitle(doc.title);
      hasVersionConflictRef.current = false;
      setHasVersionConflict(false);
      queryClient.setQueryData(documentQueryKeys.detail(documentId), doc);
      queryClient.invalidateQueries({ queryKey: documentsQueryOptions.queryKey });
    },
  });

  const applyServerDocument = useCallback(
    (doc: Document) => {
      savedContentRef.current = doc.content;
      savedVersionRef.current = doc.version;
      titleRef.current = doc.title;
      setTitle(doc.title);
      hasVersionConflictRef.current = false;
      setHasVersionConflict(false);
      queryClient.setQueryData(documentQueryKeys.detail(documentId), doc);
      saveMutation.reset();

      if (viewRef.current) {
        const nextState = EditorState.create({
          doc: parseContent(doc.content),
          plugins: viewRef.current.state.plugins,
          schema,
        });
        viewRef.current.updateState(nextState);
      }
    },
    [documentId, queryClient, saveMutation],
  );

  const scheduleAutoSave = useCallback(() => {
    if (hasVersionConflictRef.current) {
      return;
    }

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      if (hasVersionConflictRef.current) {
        return;
      }

      const content = viewRef.current ? serializeContent(viewRef.current) : savedContentRef.current;
      saveMutation.mutate({ content, title: titleRef.current, version: savedVersionRef.current });
    }, AUTO_SAVE_DELAY_MS);
  }, [saveMutation]);

  useEffect(() => {
    scheduleAutoSaveRef.current = scheduleAutoSave;
  }, [scheduleAutoSave]);

  const reloadMutation = useMutation({
    ...reloadDocumentMutationOptions(documentId),
    onSuccess: doc => {
      applyServerDocument(doc);
    },
  });

  useEffect(() => {
    socket.emit('subscribe', documentId);

    const handleDocumentUpdated = (doc: Document) => {
      if (doc.id !== documentId) {
        return;
      }

      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }

      applyServerDocument(doc);
      queryClient.invalidateQueries({ queryKey: documentsQueryOptions.queryKey });
    };

    socket.on('document:updated', handleDocumentUpdated);

    return () => {
      socket.off('document:updated', handleDocumentUpdated);
      socket.emit('unsubscribe', documentId);
    };
  }, [applyServerDocument, documentId, queryClient]);

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = editorRoot.current;
    if (root == null) {
      return undefined;
    }

    const plugins = exampleSetup({ schema });
    const view = new EditorView(root, {
      dispatchTransaction: transaction => {
        const nextState = view.state.apply(transaction);
        view.updateState(nextState);

        if (transaction.docChanged) {
          scheduleAutoSaveRef.current?.();
        }
      },
      state: EditorState.create({
        doc: parseContent(initialContent),
        plugins,
        schema,
      }),
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [initialContent]);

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
      <Box
        sx={{
          alignItems: 'center',
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          gap: 2,
          px: 3,
          py: 2,
        }}
      >
        <TextField
          fullWidth
          onChange={event => {
            const nextTitle = event.target.value;
            titleRef.current = nextTitle;
            setTitle(nextTitle);
            scheduleAutoSave();
          }}
          placeholder="Untitled"
          sx={{ flex: 1 }}
          value={title}
          variant="standard"
        />
      </Box>
      {hasVersionConflict ? (
        <Alert
          action={
            <Button
              color="inherit"
              disabled={reloadMutation.isPending}
              onClick={() => {
                reloadMutation.mutate();
              }}
              size="small"
              startIcon={<RefreshIcon />}
            >
              Reload
            </Button>
          }
          severity="warning"
          sx={{ mt: 2, mx: 3 }}
        >
          Someone else saved changes to this document. Reload to see the latest version before continuing to edit.
        </Alert>
      ) : null}
      {saveMutation.isError && !hasVersionConflict ? (
        <Box sx={{ color: 'error.main', px: 3, py: 1 }}>
          {saveMutation.error instanceof Error ? saveMutation.error.message : 'Failed to save document'}
        </Box>
      ) : null}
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
