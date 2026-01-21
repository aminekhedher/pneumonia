import os
import numpy as np
from PIL import Image
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import cv2

class ChestXRayPreprocessor:
    """Classe pour prétraiter les radiographies pulmonaires"""
    
    def __init__(self, target_size=(224, 224)):
        self.target_size = target_size
        
    def load_and_preprocess_image(self, image_path):
        """Charger et prétraiter une seule image"""
        try:
            # Charger image
            img = Image.open(image_path).convert('RGB')
            
            # Resize
            img = img.resize(self.target_size)
            
            # Convertir en array
            img_array = np.array(img)
            
            # Normaliser [0, 1]
            img_array = img_array / 255.0
            
            return img_array
            
        except Exception as e:
            print(f"Error loading {image_path}: {e}")
            return None
    
    def create_data_generators(self, train_dir, val_dir, test_dir, batch_size=32):
        """Créer les générateurs de données pour TensorFlow"""
        
        # Augmentation pour train set
        train_datagen = ImageDataGenerator(
            rescale=1./255,
            rotation_range=10,
            width_shift_range=0.1,
            height_shift_range=0.1,
            zoom_range=0.1,
            horizontal_flip=True,
            brightness_range=[0.9, 1.1],
            fill_mode='constant'
        )
        
        # Pas d'augmentation pour val/test
        test_datagen = ImageDataGenerator(rescale=1./255)
        
        # Créer générateurs
        train_generator = train_datagen.flow_from_directory(
            train_dir,
            target_size=self.target_size,
            batch_size=batch_size,
            class_mode='binary',
            color_mode='rgb',
            shuffle=True
        )
        
        val_generator = test_datagen.flow_from_directory(
            val_dir,
            target_size=self.target_size,
            batch_size=batch_size,
            class_mode='binary',
            color_mode='rgb',
            shuffle=False
        )
        
        test_generator = test_datagen.flow_from_directory(
            test_dir,
            target_size=self.target_size,
            batch_size=batch_size,
            class_mode='binary',
            color_mode='rgb',
            shuffle=False
        )
        
        return train_generator, val_generator, test_generator
    
    def analyze_dataset(self, directory):
        """Analyser un dossier d'images"""
        class_counts = {}
        total_images = 0
        
        for class_name in os.listdir(directory):
            class_path = os.path.join(directory, class_name)
            if os.path.isdir(class_path):
                count = len([f for f in os.listdir(class_path) 
                           if f.lower().endswith(('.jpeg', '.jpg', '.png'))])
                class_counts[class_name] = count
                total_images += count
        
        return class_counts, total_images

# Exemple d'utilisation
if __name__ == "__main__":
    preprocessor = ChestXRayPreprocessor()
    
    # Exemple
    sample_image = preprocessor.load_and_preprocess_image("../data/chest_xray/train/NORMAL/IM-0115-0001.jpeg")
    print(f"Sample image shape: {sample_image.shape}")
    print(f"Sample image range: [{sample_image.min():.3f}, {sample_image.max():.3f}]")