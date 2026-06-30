import DescriptionIcon from '@mui/icons-material/Description';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import type { FC, PropsWithChildren } from 'react';

export const AppLayout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar elevation={0} position="static" sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
        <Toolbar>
          <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
          <Typography
            component={Link}
            sx={{
              color: 'inherit',
              flexGrow: 1,
              fontWeight: 500,
              textDecoration: 'none',
            }}
            to="/"
            variant="h6"
          >
            Docs
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ flex: 1, py: 3 }}>
        {children}
      </Container>
    </Box>
  );
};
