import { Box } from '@mui/material';
import { exampleSetup } from 'prosemirror-example-setup';
import { DOMParser, DOMSerializer } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { useEffect, useRef } from 'react';
import type { FC } from 'react';

import { prosemirrorEditorSx } from './prosemirrorTheme';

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
  onChange: (content: string) => void;
  value: string;
}

export const DocumentEditor: FC<DocumentEditorProps> = ({ onChange, value }) => {
  const editorRoot = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const currentContentRef = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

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
          const content = serializeContent(view);
          currentContentRef.current = content;
          onChangeRef.current(content);
        }
      },
      state: EditorState.create({
        doc: parseContent(currentContentRef.current),
        plugins,
        schema,
      }),
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (value === currentContentRef.current) {
      return;
    }

    const view = viewRef.current;
    if (view == null) {
      return;
    }

    currentContentRef.current = value;
    const nextState = EditorState.create({
      doc: parseContent(value),
      plugins: view.state.plugins,
      schema,
    });
    view.updateState(nextState);
  }, [value]);

  return (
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
  );
};
