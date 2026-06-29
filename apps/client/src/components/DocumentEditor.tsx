import SaveIcon from '@mui/icons-material/Save';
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

import { updateDocument } from '../lib/api';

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
}

export const DocumentEditor: FC<DocumentEditorProps> = ({ documentId, initialContent, initialTitle }) => {
  const editorRoot = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState(initialTitle);
  const [savedTitle, setSavedTitle] = useState(initialTitle);
  const [savedContent, setSavedContent] = useState(initialContent);
  const [isDirty, setIsDirty] = useState(false);

  const saveMutation = useMutation({
    mutationFn: () => {
      const content = viewRef.current ? serializeContent(viewRef.current) : savedContent;
      return updateDocument(documentId, { content, title });
    },
    onSuccess: doc => {
      setSavedTitle(doc.title);
      setSavedContent(doc.content);
      setTitle(doc.title);
      setIsDirty(false);
      queryClient.setQueryData(['document', documentId], doc);
      queryClient.invalidateQueries({ queryKey: ['documents'] });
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
            saveMutation.mutate();
          }}
          startIcon={<SaveIcon />}
          variant="contained"
        >
          Save
        </Button>
      </Box>
      {saveMutation.isError ? (
        <Box sx={{ color: 'error.main', px: 3, py: 1 }}>
          {saveMutation.error instanceof Error ? saveMutation.error.message : 'Failed to save document'}
        </Box>
      ) : null}
      <Box className="prosemirror-editor" ref={editorRoot} sx={{ flex: 1, px: 2, py: 1 }} />
    </Paper>
  );
};
