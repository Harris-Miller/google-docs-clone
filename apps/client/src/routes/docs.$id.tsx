import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate, useParams } from '@tanstack/react-router';

import { deleteDocument, fetchDocument } from '../api/document';
import { DocumentEditor } from '../components/DocumentEditor';

const DocEditorPage = () => {
  const { id } = useParams({ from: '/docs/$id' });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: document,
    error,
    isLoading,
  } = useQuery({
    queryFn: () => fetchDocument(id),
    queryKey: ['document', id],
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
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
      <DocumentEditor
        documentId={document.id}
        initialContent={document.content}
        initialTitle={document.title}
        initialVersion={document.version}
        key={document.id}
      />
    </Box>
  );
};

export const Route = createFileRoute('/docs/$id')({
  component: DocEditorPage,
});
