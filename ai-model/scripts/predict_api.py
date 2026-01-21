# ai-model/scripts/predict_api.py
import sys
import os
import json

# Suppress TensorFlow logs
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

import numpy as np
from PIL import Image

# Ajouter le chemin pour les imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    import tensorflow as tf
    from tensorflow import keras
    print("[OK] TensorFlow imported", file=sys.stderr)
except ImportError as e:
    print(f"[ERROR] TensorFlow error: {e}", file=sys.stderr)
    sys.exit(1)

def load_and_preprocess_image(image_path, target_size=(224, 224)):
    """Prétraiter une image pour EfficientNet"""
    try:
        # Charger et convertir en RGB
        img = Image.open(image_path).convert('RGB')
        
        # Redimensionner
        img = img.resize(target_size)
        
        # Convertir en array
        img_array = np.array(img).astype('float32')
        
        # Debug: Afficher stats image avant preprocessing
        print(f"[DEBUG] Raw Image stats - Min: {img_array.min()}, Max: {img_array.max()}, Mean: {img_array.mean():.2f}", file=sys.stderr)

        # Ajouter dimension batch
        img_array = np.expand_dims(img_array, axis=0)
        
        # Preprocessing pour ce modèle spécifique :
        # Le modèle a une couche Rescaling(1/255) au sommet, mais son sous-modèle EfficientNet
        # attend déjà du [0, 255]. On doit donc multiplier par 255 pour compenser
        # la première couche et donner au sous-modèle ce qu'il attend.
        img_array = img_array * 255.0
        
        # Debug: Afficher stats image après preprocessing
        print(f"[DEBUG] Preprocessed stats - Min: {img_array.min()}, Max: {img_array.max()}, Mean: {img_array.mean():.2f}", file=sys.stderr)
        
        return img_array, True
        
    except Exception as e:
        print(f"[ERROR] Image loading error: {e}", file=sys.stderr)
        return None, False

def main():
    """Fonction principale"""
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Chemin image requis"}))
        sys.exit(1)
    
    image_path = sys.argv[1]
    
    # Vérifier que le fichier existe
    if not os.path.exists(image_path):
        print(json.dumps({"error": f"Fichier non trouvé: {image_path}"}))
        sys.exit(1)
    
    try:
        # 1. Charger le modèle (UNE SEULE FOIS)
        print("[INFO] Loading model...", file=sys.stderr)
        
        # Use absolute path relative to this script
        script_dir = os.path.dirname(os.path.abspath(__file__))
        ai_model_dir = os.path.dirname(script_dir)
        model_path = os.path.join(ai_model_dir, 'models', 'efficientnet_fine_tuned.h5')
        
        if not os.path.exists(model_path):
            print(json.dumps({"error": f"Model not found: {model_path}"}))
            sys.exit(1)
        
        model = tf.keras.models.load_model(model_path)
        print("[OK] Model loaded", file=sys.stderr)
        
        # 2. Prétraiter l'image
        print("[INFO] Preprocessing image...", file=sys.stderr)
        img_array, success = load_and_preprocess_image(image_path)
        
        if not success:
            print(json.dumps({"error": "Échec prétraitement image"}))
            sys.exit(1)
        
        # 3. Faire la prédiction
        print("[INFO] Making prediction...", file=sys.stderr)
        prediction = model.predict(img_array, verbose=0)
        
        # Debug: Afficher la forme et les valeurs brutes de la prédiction
        print(f"[DEBUG] Raw prediction shape: {prediction.shape}", file=sys.stderr)
        print(f"[DEBUG] Raw prediction values: {prediction.tolist()}", file=sys.stderr)
        
        probability = float(prediction[0][0])
        
        # 4. Déterminer le résultat
        if probability >= 0.5:
            result_class = "pneumonia"
            confidence = "high" if probability > 0.7 else "medium"
        else:
            result_class = "normal"
            probability = 1 - probability  # Inverser pour normal
            confidence = "high" if probability > 0.7 else "medium"
        
        # 5. Préparer réponse
        response = {
            "success": True,
            "prediction": result_class,
            "probability": probability,
            "confidence": confidence,
            "model_used": "EfficientNetB0",
            "processing_time": "~1.5s",
            "message": f"Radiographie classée comme: {result_class.upper()}"
        }
        
        # 6. Nettoyer fichier temporaire
        try:
            os.remove(image_path)
            print(f"[INFO] File cleaned: {image_path}", file=sys.stderr)
        except:
            pass
        
        # 7. Retourner JSON
        print(json.dumps(response, indent=2))
        
    except Exception as e:
        error_response = {
            "success": False,
            "error": str(e),
            "prediction": "error",
            "probability": 0.0
        }
        print(json.dumps(error_response))
        sys.exit(1)

if __name__ == "__main__":
    main()