import tensorflow as tf
import os

model_path = 'd:/pneumonia-detection-ai/ai-model/models/efficientnet_fine_tuned.h5'

try:
    model = tf.keras.models.load_model(model_path)
    
    for layer in model.layers:
        if 'rescaling' in layer.name.lower():
            print(f"\n=== RESCALING LAYER: {layer.name} ===")
            config = layer.get_config()
            print(f"Scale: {config.get('scale')}")
            print(f"Offset: {config.get('offset')}")
            
    # Check the functional model inside if it exists
    for layer in model.layers:
        if isinstance(layer, tf.keras.Model) or hasattr(layer, 'layers'):
            print(f"\n=== SUB-MODEL: {layer.name} ===")
            for sub_layer in layer.layers[:5]:
                print(f"  Sub-layer: {sub_layer.name}, Type: {type(sub_layer).__name__}")
                if 'rescaling' in sub_layer.name.lower():
                    print(f"    Scale: {sub_layer.get_config().get('scale')}")
                    print(f"    Offset: {sub_layer.get_config().get('offset')}")

except Exception as e:
    print(f"Error: {e}")
