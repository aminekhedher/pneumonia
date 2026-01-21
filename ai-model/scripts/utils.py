import os
import json
import matplotlib.pyplot as plt
import numpy as np
from sklearn.metrics import confusion_matrix, classification_report
import seaborn as sns

def save_model_metadata(model, history, model_name, save_dir='../models'):
    """Sauvegarder métadonnées du modèle"""
    os.makedirs(save_dir, exist_ok=True)
    
    metadata = {
        'model_name': model_name,
        'architecture': model.to_json() if hasattr(model, 'to_json') else str(model),
        'training_history': {
            'accuracy': [float(x) for x in history.history.get('accuracy', [])],
            'val_accuracy': [float(x) for x in history.history.get('val_accuracy', [])],
            'loss': [float(x) for x in history.history.get('loss', [])],
            'val_loss': [float(x) for x in history.history.get('val_loss', [])]
        },
        'final_metrics': {
            'final_train_acc': float(history.history['accuracy'][-1]),
            'final_val_acc': float(history.history['val_accuracy'][-1]),
            'final_train_loss': float(history.history['loss'][-1]),
            'final_val_loss': float(history.history['val_loss'][-1])
        }
    }
    
    metadata_path = os.path.join(save_dir, f'{model_name}_metadata.json')
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"Metadata saved to {metadata_path}")
    return metadata_path

def plot_training_history(history, model_name):
    """Visualiser l'historique d'entraînement"""
    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    
    # Plot accuracy
    axes[0].plot(history.history['accuracy'], label='Train Accuracy')
    axes[0].plot(history.history['val_accuracy'], label='Val Accuracy')
    axes[0].set_title(f'{model_name} - Accuracy')
    axes[0].set_xlabel('Epoch')
    axes[0].set_ylabel('Accuracy')
    axes[0].legend()
    axes[0].grid(True, alpha=0.3)
    
    # Plot loss
    axes[1].plot(history.history['loss'], label='Train Loss')
    axes[1].plot(history.history['val_loss'], label='Val Loss')
    axes[1].set_title(f'{model_name} - Loss')
    axes[1].set_xlabel('Epoch')
    axes[1].set_ylabel('Loss')
    axes[1].legend()
    axes[1].grid(True, alpha=0.3)
    
    plt.tight_layout()
    
    # Sauvegarder
    save_path = f'../models/{model_name}_training_plot.png'
    plt.savefig(save_path, dpi=150, bbox_inches='tight')
    plt.show()
    
    return save_path

def plot_confusion_matrix(y_true, y_pred, class_names=['Normal', 'Pneumonia']):
    """Afficher matrice de confusion"""
    cm = confusion_matrix(y_true, y_pred)
    
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                xticklabels=class_names, yticklabels=class_names)
    plt.title('Confusion Matrix')
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.tight_layout()
    plt.show()
    
    # Afficher rapport classification
    print("\n" + "="*50)
    print("CLASSIFICATION REPORT")
    print("="*50)
    print(classification_report(y_true, y_pred, target_names=class_names))
    
    return cm