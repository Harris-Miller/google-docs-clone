import type { Document, JSONContent } from '@repo/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  documentQueryKeys,
  documentsQueryOptions,
  isDocumentVersionConflict,
  reloadDocumentMutationOptions,
  updateDocumentMutationOptions,
} from '../api/document';
import { socket } from '../api/socket';

const AUTO_SAVE_DELAY_MS = 2_000;

interface UseDocumentEditorResult {
  hasVersionConflict: boolean;
  isReloading: boolean;
  onContentChange: (content: JSONContent) => void;
  onReload: () => void;
  onTitleChange: (title: string) => void;
  saveError: Error | null;
  title: string;
  value: JSONContent;
}

export const useDocumentEditor = (documentId: string, initialDoc: Document): UseDocumentEditorResult => {
  const queryClient = useQueryClient();

  const autoSaveTimerRef = useRef<null | ReturnType<typeof setTimeout>>(null);
  const titleRef = useRef(initialDoc.title);
  const savedVersionRef = useRef(initialDoc.version);
  const hasVersionConflictRef = useRef(false);
  const latestContentRef = useRef(initialDoc.content);

  const [title, setTitle] = useState(initialDoc.title);
  const [hasVersionConflict, setHasVersionConflict] = useState(false);
  const [externalContent, setExternalContent] = useState(initialDoc.content);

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
      savedVersionRef.current = doc.version;
      titleRef.current = doc.title;
      setTitle(doc.title);
      hasVersionConflictRef.current = false;
      setHasVersionConflict(false);
      queryClient.setQueryData(documentQueryKeys.detail(documentId), doc);
      queryClient.invalidateQueries({ queryKey: documentsQueryOptions.queryKey });
    },
  });

  const saveMutationRef = useRef(saveMutation);
  useEffect(() => {
    saveMutationRef.current = saveMutation;
  }, [saveMutation]);

  const scheduleAutoSave = useCallback(() => {
    if (hasVersionConflictRef.current) {
      return;
    }

    if (autoSaveTimerRef.current != null) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      if (hasVersionConflictRef.current) {
        return;
      }

      saveMutationRef.current.mutate({
        content: latestContentRef.current,
        title: titleRef.current,
        version: savedVersionRef.current,
      });
    }, AUTO_SAVE_DELAY_MS);
  }, []);

  const onContentChange = useCallback(
    (content: JSONContent) => {
      latestContentRef.current = content;
      scheduleAutoSave();
    },
    [scheduleAutoSave],
  );

  const onTitleChange = useCallback(
    (nextTitle: string) => {
      titleRef.current = nextTitle;
      setTitle(nextTitle);
      scheduleAutoSave();
    },
    [scheduleAutoSave],
  );

  const applyExternalDocument = useCallback(
    (doc: Document) => {
      if (autoSaveTimerRef.current != null) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }

      saveMutationRef.current.reset();
      savedVersionRef.current = doc.version;
      titleRef.current = doc.title;
      latestContentRef.current = doc.content;
      setTitle(doc.title);
      hasVersionConflictRef.current = false;
      setHasVersionConflict(false);
      queryClient.setQueryData(documentQueryKeys.detail(documentId), doc);
      setExternalContent(doc.content);
    },
    [documentId, queryClient],
  );

  const applyExternalDocumentRef = useRef(applyExternalDocument);
  useEffect(() => {
    applyExternalDocumentRef.current = applyExternalDocument;
  }, [applyExternalDocument]);

  const reloadMutation = useMutation({
    ...reloadDocumentMutationOptions(documentId),
    onSuccess: doc => {
      applyExternalDocument(doc);
    },
  });

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current != null) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    socket.emit('subscribe', documentId);

    const handleDocumentUpdated = (doc: Document) => {
      if (doc.id !== documentId) {
        return;
      }

      applyExternalDocumentRef.current(doc);
      queryClient.invalidateQueries({ queryKey: documentsQueryOptions.queryKey });
    };

    socket.on('document:updated', handleDocumentUpdated);

    return () => {
      socket.off('document:updated', handleDocumentUpdated);
      socket.emit('unsubscribe', documentId);
    };
  }, [documentId, queryClient]);

  return {
    hasVersionConflict,
    isReloading: reloadMutation.isPending,
    onContentChange,
    onReload: () => {
      reloadMutation.mutate();
    },
    onTitleChange,
    saveError: saveMutation.isError && !hasVersionConflict ? saveMutation.error : null,
    title,
    value: externalContent,
  };
};
