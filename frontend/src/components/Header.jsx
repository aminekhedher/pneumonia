// frontend/src/components/Header.jsx
import React from 'react';
import { AppBar, Toolbar, Typography, Box } from '@mui/material';
import { LocalHospital } from '@mui/icons-material';

const Header = () => {
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: '#0f172a',
        borderBottom: '1px solid #1e293b',
      }}
    >
      <Toolbar sx={{ py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <LocalHospital sx={{ fontSize: 28, color: '#38bdf8' }} />
          <Box>
            <Typography variant="h6" sx={{
              fontWeight: 800,
              color: 'white',
              lineHeight: 1.2,
              letterSpacing: -0.5
            }}>
              PNEUMODETECT AI
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 500 }}>
              SYSTÈME D'ANALYSE RADIOLOGIQUE
            </Typography>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;