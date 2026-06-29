import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link, useParams } from '@tanstack/react-router';

import { LiveEditor } from '../components/LiveEditor';
import { fetchDocument } from '../lib/api';

const DocEditorPage = () => {
  const { id } = useParams({ from: '/docs/$id' });
  const {
    data: document,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => fetchDocument(id),
    queryKey: ['document', id],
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
      <Button component={Link} startIcon={<ArrowBackIcon />} sx={{ mb: 2 }} to="/">
        All documents
      </Button>
      <LiveEditor automergeUrl={document.automergeUrl} title={document.title} />
    </Box>
  );
};

export const Route = createFileRoute('/docs/$id')({
  component: DocEditorPage,
});
