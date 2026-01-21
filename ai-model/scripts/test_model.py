import tensorflow as tf
import numpy as np
from PIL import Image
import sys
import os

def predict_pneumonia(model_path, image_path):
    """
    Simple function to test if an image has pneumonia or not
    """
    print(f"\n🔍 Testing image: {image_path}")
    
    # 1. Load the model
    try:
        model = tf.keras.models.load_model(model_path)
        print("✅ Model loaded successfully!")
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        return
    
    # 2. Load and preprocess image
    try:
        # Open image
        img = Image.open(image_path).convert('RGB')
        
        # Resize to model's expected size (common sizes: 224x224, 256x256)
        img = img.resize((224, 224))  # Change to your model's input size
        
        # Convert to numpy array and normalize
        img_array = np.array(img) / 255.0
        
        # Add batch dimension: shape becomes (1, 224, 224, 3)
        img_array = np.expand_dims(img_array, axis=0)
        
        print(f"✅ Image loaded and preprocessed")
        print(f"   Shape: {img_array.shape}")
    except Exception as e:
        print(f"❌ Error processing image: {e}")
        return
    
    # 3. Make prediction
    try:
        prediction = model.predict(img_array, verbose=0)
        print("✅ Prediction made!")
    except Exception as e:
        print(f"❌ Error making prediction: {e}")
        return
    
    # 4. Interpret the result
    print("\n" + "="*50)
    print("📊 RESULTS:")
    print("="*50)
    
    # Check model output format
    if len(prediction[0]) == 1:
        # Single output: probability of pneumonia
        pneumonia_prob = float(prediction[0][0])
        normal_prob = 1 - pneumonia_prob
    elif len(prediction[0]) == 2:
        # Two outputs: [normal_prob, pneumonia_prob] or [pneumonia_prob, normal_prob]
        # Try both orders
        if prediction[0][0] > prediction[0][1]:
            normal_prob = float(prediction[0][0])
            pneumonia_prob = float(prediction[0][1])
        else:
            pneumonia_prob = float(prediction[0][0])
            normal_prob = float(prediction[0][1])
    else:
        print(f"❌ Unexpected model output shape: {prediction.shape}")
        return
    
    # Display results
    print(f"\n📈 Normal probability:    {normal_prob:.4f} ({normal_prob*100:.1f}%)")
    print(f"📉 Pneumonia probability: {pneumonia_prob:.4f} ({pneumonia_prob*100:.1f}%)")
    
    print(f"\n{'='*50}")
    print("🏥 DIAGNOSIS:")
    print("="*50)
    
    # Determine diagnosis (threshold at 0.5)
    if pneumonia_prob > 0.5:
        print(f"\n⚠️  ⚠️  ⚠️  PNEUMONIA DETECTED!")
        print(f"   Confidence: {pneumonia_prob*100:.1f}%")
    else:
        print(f"\n✅ ✅ ✅ NO PNEUMONIA")
        print(f"   Confidence: {normal_prob*100:.1f}%")
    
    print(f"\n💡 Interpretation:")
    if pneumonia_prob > 0.8:
        print("   High likelihood of pneumonia - Clinical consultation recommended")
    elif pneumonia_prob > 0.5:
        print("   Possible pneumonia - Further examination suggested")
    elif pneumonia_prob > 0.2:
        print("   Low probability of pneumonia - Likely normal")
    else:
        print("   Very low probability of pneumonia - Appears normal")
    
    return pneumonia_prob

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python test_model.py <model_path> <image_path>")
        print("Example: python test_model.py pneumonia_model.h5 chest_xray.jpg")
        sys.exit(1)
    
    model_path = sys.argv[1]
    image_path = sys.argv[2]
    
    predict_pneumonia(model_path, image_path)