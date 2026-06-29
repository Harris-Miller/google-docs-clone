import { createFileRoute, Link } from "@tanstack/react-router";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { LiveEditor } from "../components/LiveEditor";
import { fetchDocument } from "../lib/api";

export const Route = createFileRoute("/docs/$id")({
  component: DocEditorPage,
});

function DocEditorPage() {
  const { id } = Route.useParams();
  const { data: document, isLoading, error } = useQuery({
    queryKey: ["document", id],
    queryFn: () => fetchDocument(id),
  });

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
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
        <Button component={Link} to="/" startIcon={<ArrowBackIcon />}>
          Back to documents
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button component={Link} to="/" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        All documents
      </Button>
      <LiveEditor automergeUrl={document.automergeUrl} title={document.title} />
    </Box>
  );
}
