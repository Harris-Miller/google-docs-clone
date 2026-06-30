import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Box, Button, CircularProgress, Paper, TextField, Typography } from '@mui/material';
import type { Document } from '@repo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate, useParams } from '@tanstack/react-router';
import type { FC } from 'react';

import { deleteDocumentMutationOptions, documentQueryOptions, documentsQueryOptions } from '../api/document';
import { DocumentEditor } from '../components/document/DocumentEditor';
import { useDocumentEditor } from '../hooks/useDocumentEditor';

const DocumentWorkspace: FC<{ document: Document }> = ({ document }) => {
  const { hasVersionConflict, isReloading, onContentChange, onReload, onTitleChange, saveError, title, value } =
    useDocumentEditor(document.id, document);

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
            onTitleChange(event.target.value);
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
            <Button color="inherit" disabled={isReloading} onClick={onReload} size="small" startIcon={<RefreshIcon />}>
              Reload
            </Button>
          }
          severity="warning"
          sx={{ mt: 2, mx: 3 }}
        >
          Someone else saved changes to this document. Reload to see the latest version before continuing to edit.
        </Alert>
      ) : null}
      {saveError ? <Box sx={{ color: 'error.main', px: 3, py: 1 }}>{saveError.message}</Box> : null}
      <DocumentEditor onChange={onContentChange} value={value} />
    </Paper>
  );
};

const DocEditorPage = () => {
  const { id } = useParams({ from: '/docs/$id' });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: document, error, isLoading } = useQuery(documentQueryOptions(id));

  const deleteMutation = useMutation({
    ...deleteDocumentMutationOptions(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentsQueryOptions.queryKey });
      navigate({ to: '/' });
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !document) {
    return (
      <Box>
        <Typography color="error" sx={{ mb: 2 }}>
          Document not found.
        </Typography>
        <Button component={Link} startIcon={<ArrowBackIcon />} to="/">
          Back to documents
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Button component={Link} startIcon={<ArrowBackIcon />} to="/">
          All documents
        </Button>
        <Button
          color="error"
          disabled={deleteMutation.isPending}
          onClick={() => {
            deleteMutation.mutate();
          }}
          startIcon={<DeleteIcon />}
          variant="outlined"
        >
          Delete
        </Button>
      </Box>
      <DocumentWorkspace document={document} key={document.id} />
    </Box>
  );
};

export const Route = createFileRoute('/docs/$id')({
  component: DocEditorPage,
});
