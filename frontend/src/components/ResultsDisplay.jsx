// frontend/src/components/ResultsDisplay.jsx
import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { motion } from 'framer-motion';

const ResultsDisplay = ({ result }) => {
  if (!result) return null;

  const isPneumonia = result.prediction === 'pneumonia';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Card sx={{
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        border: '1px solid',
        borderColor: isPneumonia ? '#fee2e2' : '#dcfce7',
        bgcolor: isPneumonia ? '#fffafb' : '#f8fff9'
      }}>
        <CardContent sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="overline" sx={{ color: 'text.secondary', letterSpacing: 2, fontWeight: 600 }}>
            RÉSULTAT DE L'ANALYSE
          </Typography>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              mt: 2,
              color: isPneumonia ? '#dc2626' : '#16a34a',
              textTransform: 'uppercase'
            }}
          >
            {isPneumonia ? 'Pneumonie' : 'Normal'}
          </Typography>
          <Box sx={{ mt: 4, px: 4 }}>
            <Typography variant="body2" color="text.secondary">
              {isPneumonia
                ? "L'analyse IA indique des signes de pneumonie. Une consultation médicale immédiate est recommandée."
                : "L'analyse IA n'a détecté aucun signe de pneumonie sur cette radiographie."}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ResultsDisplay;