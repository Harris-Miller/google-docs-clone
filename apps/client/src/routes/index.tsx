import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import AddIcon from "@mui/icons-material/Add";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createDocument, fetchDocuments } from "../lib/api";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: documents, isLoading, error } = useQuery({
    queryKey: ["documents"],
    queryFn: fetchDocuments,
  });

  const createMutation = useMutation({
    mutationFn: () => createDocument(),
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      navigate({ to: "/docs/$id", params: { id: doc.id } });
    },
  });

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" component="h1">
          Your documents
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending}
        >
          Create New Doc
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: 1, borderColor: "divider" }}>
        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Typography color="error" sx={{ p: 3 }}>
            Failed to load documents. Make sure the server is running.
          </Typography>
        )}

        {!isLoading && !error && documents?.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            No documents yet. Create your first one!
          </Typography>
        )}

        <List disablePadding>
          {documents?.map((doc) => (
            <ListItem key={doc.id} disablePadding divider>
              <ListItemButton component={Link} to="/docs/$id" params={{ id: doc.id }}>
                <ListItemText
                  primary={doc.title}
                  secondary={`Updated ${new Date(doc.updatedAt).toLocaleString()}`}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
