import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';

import { createDocument, fetchDocuments } from '../api/document';

const LandingPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: documents,
    error,
    isLoading,
  } = useQuery({
    queryFn: fetchDocuments,
    queryKey: ['documents'],
  });

  const createMutation = useMutation({
    mutationFn: () => createDocument(),
    onSuccess: doc => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      navigate({ params: { id: doc.id }, to: '/docs/$id' });
    },
  });

  return (
    <Box>
      <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography component="h1" variant="h4">
          Your documents
        </Typography>
        <Button
          disabled={createMutation.isPending}
          onClick={() => {
            createMutation.mutate();
          }}
          startIcon={<AddIcon />}
          variant="contained"
        >
          Create New Doc
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : null}

        {error ? (
          <Typography color="error" sx={{ p: 3 }}>
            Failed to load documents. Make sure the server is running.
          </Typography>
        ) : null}

        {!isLoading && !error && documents?.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            No documents yet. Create your first one!
          </Typography>
        )}

        <List disablePadding>
          {documents?.map(doc => (
            <ListItem disablePadding divider key={doc.id}>
              <Link
                params={{ id: doc.id }}
                style={{ color: 'inherit', display: 'block', textDecoration: 'none' }}
                to="/docs/$id"
              >
                <ListItemButton>
                  <ListItemText primary={doc.title} secondary={`Updated ${new Date(doc.updatedAt).toLocaleString()}`} />
                </ListItemButton>
              </Link>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export const Route = createFileRoute('/')({
  component: LandingPage,
});
