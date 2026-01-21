// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import {
  Container,
  Box,
  Snackbar,
  Alert,
  Fade,
  Typography,
  Button,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { Science } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import ImageUploadZone from './components/ImageUploadZone';
import ResultsDisplay from './components/ResultsDisplay';
import { uploadImage, checkHealth } from './services/api';
import medicalTheme from './theme/medicalTheme';
import './styles/global.css';

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [imagePreview, setImagePreview] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');

  // Vérifier la santé de l'API au démarrage
  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      await checkHealth();
      setApiStatus('healthy');
      showSnackbar('✅ Connecté au serveur d\'analyse', 'success');
    } catch (error) {
      setApiStatus('unhealthy');
      showSnackbar('⚠️ Serveur d\'analyse non disponible', 'warning');
    }
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleUpload = async (file) => {
    setLoading(true);
    setResult(null);

    // Créer preview
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);

    try {
      const response = await uploadImage(file);

      // Ajouter l'image preview aux résultats
      response.imagePreview = imagePreview;

      setResult(response);
      showSnackbar(
        `✅ Analyse terminée: ${response.prediction === 'pneumonia' ? 'Pneumonie détectée' : 'Normal'}`,
        response.prediction === 'pneumonia' ? 'warning' : 'success'
      );
    } catch (error) {
      console.error('Upload error:', error);
      showSnackbar(
        error.userMessage || 'Erreur lors de l\'analyse',
        'error'
      );
      setImagePreview(null);
    } finally {
      setLoading(false);
    }
  };

  const handleNewAnalysis = () => {
    setResult(null);
    setImagePreview(null);
    showSnackbar('Prêt pour une nouvelle analyse', 'info');
  };

  return (
    <ThemeProvider theme={medicalTheme}>
      <CssBaseline />

      <Box sx={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
      }}>
        <Header />

        <Container maxWidth="lg" sx={{ py: 6 }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Status bar */}
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 6,
              p: 2.5,
              backgroundColor: 'white',
              borderRadius: 1,
              border: '1px solid #e2e8f0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: apiStatus === 'healthy' ? '#10b981' :
                    apiStatus === 'checking' ? '#f59e0b' : '#ef4444',
                  animation: apiStatus === 'checking' ? 'pulse 1.5s infinite' : 'none'
                }} />
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#64748b' }}>
                  {apiStatus === 'healthy' ? 'Système opérationnel' :
                    apiStatus === 'checking' ? 'Vérification du système...' :
                      'Serveur hors ligne'}
                </Typography>
              </Box>

              {result && (
                <Button
                  variant="text"
                  size="small"
                  onClick={handleNewAnalysis}
                  sx={{ color: '#64748b', '&:hover': { color: '#0f172a' } }}
                >
                  Nouvelle analyse
                </Button>
              )}
            </Box>

            {/* Contenu principal */}
            <Grid container spacing={4}>
              {/* Colonne gauche - Upload */}
              <Grid item xs={12} md={6}>
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <ImageUploadZone
                    onUpload={handleUpload}
                    loading={loading}
                  />
                </motion.div>
              </Grid>

              {/* Colonne droite - Résultats */}
              <Grid item xs={12} md={6}>
                <AnimatePresence mode="wait">
                  {result ? (
                    <motion.div
                      key="results"
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 20, opacity: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <ResultsDisplay
                        result={result}
                        imageUrl={imagePreview}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card sx={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(255, 255, 255, 0.7)'
                      }}>
                        <CardContent sx={{ textAlign: 'center', py: 8 }}>
                          <Science sx={{ fontSize: 60, color: 'grey.300', mb: 2 }} />
                          <Typography variant="h6" color="text.secondary" gutterBottom>
                            En attente d'analyse
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Téléchargez une radiographie pour commencer l'analyse IA
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Grid>
            </Grid>

            {/* Footer info */}
            <Fade in={!result && !loading}>
              <Box sx={{ mt: 6, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" paragraph>
                  💡 <strong>Comment ça marche :</strong> Notre IA analyse les patterns dans les radiographies
                  pour détecter les signes de pneumonie avec une précision de 94.2%.
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  ⚠️ Cet outil est à but éducatif. Consultez toujours un professionnel de santé pour un diagnostic médical.
                </Typography>
              </Box>
            </Fade>
          </motion.div>
        </Container>
      </Box>

      {/* Snackbar notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default App;