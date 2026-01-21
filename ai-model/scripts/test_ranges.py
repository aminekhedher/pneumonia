import tensorflow as tf
import numpy as np
from PIL import Image
import os

model_path = 'd:/pneumonia-detection-ai/ai-model/models/efficientnet_fine_tuned.h5'
model = tf.keras.models.load_model(model_path)

uploads_dir = 'd:/pneumonia-detection-ai/backend/uploads'
files = [f for f in os.listdir(uploads_dir) if f.endswith(('.jpeg', '.jpg', '.png'))]

if not files:
    print("No images found in uploads")
    exit(0)

for filename in files:
    image_path = os.path.join(uploads_dir, filename)
    print(f"\n--- Testing: {filename} ---")
    try:
        img = Image.open(image_path).convert('RGB').resize((224, 224))
        img_array = np.array(img).astype('float32')
        
        # Test compensated
        input_data = np.expand_dims(img_array * 255.0, axis=0)
        pred = model.predict(input_data, verbose=0)
        print(f"Prediction (Compensated): {pred[0][0]:.4f}")
        
        # Test raw
        input_raw = np.expand_dims(img_array, axis=0)
        pred_raw = model.predict(input_raw, verbose=0)
        print(f"Prediction (Raw 0-255): {pred_raw[0][0]:.4f}")
    except Exception as e:
        print(f"Error processing {filename}: {e}")
