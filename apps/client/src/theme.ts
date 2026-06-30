import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  colorSchemes: {
    dark: {
      palette: {
        background: {
          default: '#202124',
          paper: '#303134',
        },
        primary: {
          main: '#8ab4f8',
        },
      },
    },
    light: {
      palette: {
        background: {
          default: '#f8f9fa',
          paper: '#ffffff',
        },
        primary: {
          main: '#1a73e8',
        },
      },
    },
  },
  typography: {
    fontFamily: '"Google Sans", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});
