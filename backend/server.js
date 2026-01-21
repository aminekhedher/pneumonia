// backend/server.js
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

// Initialiser Express
const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],  // Your frontend address
  credentials: true
}));
app.use(express.json());

// Configurer multer pour upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Seuls les fichiers JPEG, JPG et PNG sont autorisés'));
  }
});

// Fonction de logging fichier
const logToFile = (message) => {
  const logPath = path.join(__dirname, 'backend_debug.log');
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  fs.appendFileSync(logPath, logMessage);
};

// Route test
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Backend running',
    timestamp: new Date().toISOString()
  });
});

// Route de prédiction
app.post('/api/predict', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucune image fournie' });
    }

    logToFile(`📤 Image reçue: ${req.file.path}`);
    console.log(`📤 Image reçue: ${req.file.path}`);

    // CHEMIN ABSOLU pour Python (VENV)
    // Utiliser le python du venv pour s'assurer d'avoir les bonnes libs
    const pythonExecutable = path.resolve(__dirname, '../venv/Scripts/python.exe');
    const pythonScriptPath = path.resolve(__dirname, '../ai-model/scripts/predict_api.py');
    const imagePath = path.resolve(req.file.path);

    const command = `${pythonExecutable} ${pythonScriptPath} ${imagePath}`;
    logToFile(`🐍 Commande: ${command}`);
    console.log(`🐍 Appel Python: ${command}`);

    // Appeler Python avec environnement modifié pour supprimer logs TF
    const pythonProcess = spawn(pythonExecutable, [pythonScriptPath, imagePath], {
      env: { ...process.env, TF_CPP_MIN_LOG_LEVEL: '2' }
    });

    let result = '';
    let error = '';

    pythonProcess.stdout.on('data', (data) => {
      const str = data.toString();
      result += str;
      logToFile(`STDOUT: ${str}`);
    });

    pythonProcess.stderr.on('data', (data) => {
      const str = data.toString();
      error += str;
      logToFile(`STDERR: ${str}`);
      console.error(`Python stderr: ${data}`);
    });

    pythonProcess.on('close', (code) => {
      logToFile(`EXIT CODE: ${code}`);
      console.log(`Python process exited with code ${code}`);

      try {
        if (code === 0 && result) {
          // Tenter de nettoyer le résultat si des logs ont fuité
          const jsonStartIndex = result.indexOf('{');
          const jsonEndIndex = result.lastIndexOf('}');

          if (jsonStartIndex !== -1 && jsonEndIndex !== -1) {
            const jsonStr = result.substring(jsonStartIndex, jsonEndIndex + 1);
            logToFile(`JSON extrait: ${jsonStr}`);
            const predictionResult = JSON.parse(jsonStr);
            predictionResult.timestamp = new Date().toISOString();
            res.json(predictionResult);
          } else {
            logToFile('ERREUR: Pas de JSON trouvé');
            throw new Error('No JSON found in output');
          }
        } else {
          logToFile(`ERREUR PROCESS: ${error}`);
          res.status(500).json({
            error: 'Erreur prédiction Python',
            details: error || 'No output from Python',
            code: code
          });
        }
      } catch (parseError) {
        logToFile(`ERREUR PARSING: ${parseError.message}`);
        console.error('Parse error:', parseError);
        res.status(500).json({
          error: 'Erreur parsing réponse Python',
          raw: result,
          parseError: parseError.message
        });
      }
    });

  } catch (error) {
    logToFile(`EXCEPTION: ${error.message}`);
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: error.message });
  }
});

// Démarrer serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend démarré sur http://localhost:${PORT}`);
  console.log(`📤 Upload route: POST http://localhost:${PORT}/api/predict`);
});