import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
    mode: 'light',
    primary: {
      main: '#1a73e8',
    },
  },
  typography: {
    fontFamily: '"Google Sans", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});
