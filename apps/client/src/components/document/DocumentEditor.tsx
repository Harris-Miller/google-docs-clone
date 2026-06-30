import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import Looks3Icon from '@mui/icons-material/Looks3';
import LooksOneIcon from '@mui/icons-material/LooksOne';
import LooksTwoIcon from '@mui/icons-material/LooksTwo';
import { Box, Divider, Stack, ToggleButton } from '@mui/material';
import type { Editor, JSONContent } from '@tiptap/core';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef } from 'react';
import type { FC } from 'react';

import './editor.css';

interface DocumentEditorProps {
  onChange: (content: JSONContent) => void;
  value: JSONContent;
}

const EditorToolbar: FC<{ editor: Editor }> = ({ editor }) => {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      isBlockquote: e.isActive('blockquote'),
      isBold: e.isActive('bold'),
      isBulletList: e.isActive('bulletList'),
      isHeading1: e.isActive('heading', { level: 1 }),
      isHeading2: e.isActive('heading', { level: 2 }),
      isHeading3: e.isActive('heading', { level: 3 }),
      isItalic: e.isActive('italic'),
      isOrderedList: e.isActive('orderedList'),
    }),
  });

  return (
    <Stack
      direction="row"
      divider={<Divider flexItem orientation="vertical" />}
      spacing={1}
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        flexWrap: 'wrap',
        gap: 1,
        px: 2,
        py: 1,
      }}
    >
      <Stack direction="row" spacing={0.5}>
        <ToggleButton
          aria-label="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          selected={state.isBold}
          size="small"
          value="bold"
        >
          <FormatBoldIcon fontSize="small" />
        </ToggleButton>
        <ToggleButton
          aria-label="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          selected={state.isItalic}
          size="small"
          value="italic"
        >
          <FormatItalicIcon fontSize="small" />
        </ToggleButton>
      </Stack>
      <Stack direction="row" spacing={0.5}>
        <ToggleButton
          aria-label="Heading 1"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          selected={state.isHeading1}
          size="small"
          value="h1"
        >
          <LooksOneIcon fontSize="small" />
        </ToggleButton>
        <ToggleButton
          aria-label="Heading 2"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          selected={state.isHeading2}
          size="small"
          value="h2"
        >
          <LooksTwoIcon fontSize="small" />
        </ToggleButton>
        <ToggleButton
          aria-label="Heading 3"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          selected={state.isHeading3}
          size="small"
          value="h3"
        >
          <Looks3Icon fontSize="small" />
        </ToggleButton>
      </Stack>
      <Stack direction="row" spacing={0.5}>
        <ToggleButton
          aria-label="Bullet list"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          selected={state.isBulletList}
          size="small"
          value="bulletList"
        >
          <FormatListBulletedIcon fontSize="small" />
        </ToggleButton>
        <ToggleButton
          aria-label="Ordered list"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          selected={state.isOrderedList}
          size="small"
          value="orderedList"
        >
          <FormatListNumberedIcon fontSize="small" />
        </ToggleButton>
        <ToggleButton
          aria-label="Blockquote"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          selected={state.isBlockquote}
          size="small"
          value="blockquote"
        >
          <FormatQuoteIcon fontSize="small" />
        </ToggleButton>
      </Stack>
    </Stack>
  );
};

export const DocumentEditor: FC<DocumentEditorProps> = ({ onChange, value }) => {
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    content: value,
    extensions: [StarterKit],
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => {
      onChangeRef.current(e.getJSON());
    },
  });

  useEffect(() => {
    if (editor == null || JSON.stringify(value) === JSON.stringify(editor.getJSON())) {
      return;
    }

    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  return (
    <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
      {editor == null ? null : <EditorToolbar editor={editor} />}
      <Box
        className="tiptap-editor"
        sx={theme => ({
          '& .tiptap blockquote': {
            borderLeft: `3px solid ${theme.palette.divider}`,
            color: theme.palette.text.secondary,
            marginLeft: 0,
            paddingLeft: theme.spacing(2),
          },
          '& .tiptap code': {
            backgroundColor: theme.palette.action.hover,
            borderRadius: theme.shape.borderRadius,
            padding: '0.1em 0.3em',
          },
          '& .tiptap hr': {
            border: 'none',
            borderTop: `1px solid ${theme.palette.divider}`,
          },
          flex: 1,
          px: 2,
          py: 1,
        })}
      >
        <EditorContent editor={editor} />
      </Box>
    </Box>
  );
};
