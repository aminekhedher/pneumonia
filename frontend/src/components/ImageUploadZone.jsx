// frontend/src/components/ImageUploadZone.jsx
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Card, CardContent, Typography, Box, Button,
  LinearProgress, Alert, Fade
} from '@mui/material';
import {
  FileUploadOutlined, DeleteOutline,
  SearchOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const ImageUploadZone = ({ onUpload, loading }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    if (rejectedFiles.length > 0) {
      setError('Format non supporté. Utilisez JPG, PNG (max 5MB)');
      return;
    }
    const selectedFile = acceptedFiles[0];
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('Fichier trop volumineux (max 5MB)');
      return;
    }
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(selectedFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpeg', '.jpg'], 'image/png': ['.png'] },
    maxFiles: 1,
  });

  const handleUpload = () => {
    if (file && onUpload) onUpload(file);
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setError('');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card sx={{ borderRadius: 1, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
            Analyse de Radiographie
          </Typography>

          {!file ? (
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed #cbd5e1',
                borderRadius: 1,
                p: 6,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': { borderColor: '#0f172a', bgcolor: '#f8fafc' }
              }}
            >
              <input {...getInputProps()} />
              <FileUploadOutlined sx={{ fontSize: 40, color: '#94a3b8', mb: 2 }} />
              <Typography sx={{ fontWeight: 600, color: '#1e293b' }}>
                {isDragActive ? 'Déposez le fichier' : 'Télécharger une radiographie'}
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b', mt: 1 }}>
                Glissez-déposez ou cliquez pour parcourir (JPG, PNG)
              </Typography>
            </Box>
          ) : (
            <Box>
              <Box sx={{ position: 'relative', mb: 3, borderRadius: 1, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                <img src={preview} alt="Preview" style={{ width: '100%', height: 300, objectFit: 'contain', display: 'block', backgroundColor: '#f1f5f9' }} />
                <Button
                  size="small"
                  onClick={handleRemove}
                  sx={{ position: 'absolute', top: 10, right: 10, bgcolor: 'rgba(255,255,255,0.9)', color: '#ef4444', '&:hover': { bgcolor: 'white' } }}
                  startIcon={<DeleteOutline />}
                >
                  Supprimer
                </Button>
              </Box>

              <Typography variant="body2" sx={{ color: '#64748b', mb: 3, textAlign: 'center' }}>
                Fichier : <strong>{file.name}</strong> ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </Typography>

              <Button
                fullWidth
                variant="contained"
                onClick={handleUpload}
                disabled={loading}
                startIcon={<SearchOutlined />}
                sx={{
                  py: 1.5,
                  bgcolor: '#0f172a',
                  '&:hover': { bgcolor: '#1e293b' },
                  boxShadow: 'none',
                  fontWeight: 600
                }}
              >
                {loading ? 'Analyse en cours...' : 'Lancer l\'Analyse'}
              </Button>
            </Box>
          )}

          {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 1 }}>{error}</Alert>}

          {loading && (
            <Box sx={{ mt: 3 }}>
              <LinearProgress sx={{ height: 4, borderRadius: 2, bgcolor: '#f1f5f9', '& .MuiLinearProgress-bar': { bgcolor: '#0f172a' } }} />
            </Box>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ImageUploadZone;