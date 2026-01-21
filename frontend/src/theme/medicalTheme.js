// frontend/src/theme/medicalTheme.js
import { createTheme } from '@mui/material/styles';

const medicalTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1a73e8',      // Bleu médical confiance
      light: '#63a4ff',
      dark: '#0045b3',
    },
    secondary: {
      main: '#00bcd4',      // Cyan moderne
      light: '#62efff',
      dark: '#008ba3',
    },
    error: {
      main: '#f44336',      // Rouge alerte
    },
    warning: {
      main: '#ff9800',      // Orange attention
    },
    success: {
      main: '#4caf50',      // Vert validation
    },
    background: {
      default: '#f8fafc',   // Fond très léger
      paper: '#ffffff',     // Cartes blanches
    },
    medical: {
      normal: '#34a853',    // Vert pour "Normal"
      pneumonia: '#ea4335', // Rouge pour "Pneumonia"
      highlight: '#4285f4', // Bleu highlight
      neutral: '#5f6368',   // Gris neutre
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      color: '#1a237e',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      color: '#283593',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1a73e8 0%, #4285f4 100%)',
          boxShadow: '0 4px 12px rgba(26, 115, 232, 0.2)',
          '&:hover': {
            background: 'linear-gradient(135deg, #0d47a1 0%, #1a73e8 100%)',
            boxShadow: '0 6px 16px rgba(26, 115, 232, 0.3)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          transition: 'transform 0.3s, box-shadow 0.3s',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
          },
        },
      },
    },
  },
});

export default medicalTheme;