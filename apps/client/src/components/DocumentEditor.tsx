import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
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

import 'prosemirror-example-setup/style/style.css';
import 'prosemirror-menu/style/menu.css';
import 'prosemirror-view/style/prosemirror.css';
import './editor.css';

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
  const queryClient = useQueryClient();

  const [title, setTitle] = useState(initialTitle);
  const [savedTitle, setSavedTitle] = useState(initialTitle);
  const [savedContent, setSavedContent] = useState(initialContent);
  const [savedVersion, setSavedVersion] = useState(initialVersion);
  const [isDirty, setIsDirty] = useState(false);
  const [hasVersionConflict, setHasVersionConflict] = useState(false);

  const saveMutation = useMutation({
    ...updateDocumentMutationOptions(documentId),
    onError: error => {
      if (isDocumentVersionConflict(error)) {
        setHasVersionConflict(true);
        saveMutation.reset();
      }
    },
    onSuccess: doc => {
      setSavedTitle(doc.title);
      setSavedContent(doc.content);
      setSavedVersion(doc.version);
      setTitle(doc.title);
      setIsDirty(false);
      setHasVersionConflict(false);
      queryClient.setQueryData(documentQueryKeys.detail(documentId), doc);
      queryClient.invalidateQueries({ queryKey: documentsQueryOptions.queryKey });
    },
  });

  const reloadMutation = useMutation({
    ...reloadDocumentMutationOptions(documentId),
    onSuccess: doc => {
      setSavedTitle(doc.title);
      setSavedContent(doc.content);
      setSavedVersion(doc.version);
      setTitle(doc.title);
      setIsDirty(false);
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
  });

  const markDirty = useCallback(() => {
    setIsDirty(true);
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
          markDirty();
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
  }, [initialContent, markDirty]);

  const titleDirty = title !== savedTitle;
  const hasUnsavedChanges = isDirty || titleDirty;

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
            setTitle(event.target.value);
          }}
          placeholder="Untitled"
          sx={{ flex: 1 }}
          value={title}
          variant="standard"
        />
        {hasUnsavedChanges ? <Chip color="warning" label="Unsaved" size="small" variant="outlined" /> : null}
        <Button
          disabled={!hasUnsavedChanges || saveMutation.isPending}
          onClick={() => {
            const content = viewRef.current ? serializeContent(viewRef.current) : savedContent;
            saveMutation.mutate({ content, title, version: savedVersion });
          }}
          startIcon={<SaveIcon />}
          variant="contained"
        >
          Save
        </Button>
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
          Someone else saved changes to this document. Reload to see the latest version before saving again.
        </Alert>
      ) : null}
      {saveMutation.isError && !hasVersionConflict ? (
        <Box sx={{ color: 'error.main', px: 3, py: 1 }}>
          {saveMutation.error instanceof Error ? saveMutation.error.message : 'Failed to save document'}
        </Box>
      ) : null}
      <Box className="prosemirror-editor" ref={editorRoot} sx={{ flex: 1, px: 2, py: 1 }} />
    </Paper>
  );
};
