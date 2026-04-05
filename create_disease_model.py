"""
Disease Detection Model Builder (Lightweight Version)
Creates a disease detection model using scikit-learn and image processing
"""

import os
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import cv2
import joblib
import warnings
warnings.filterwarnings('ignore')

def extract_image_features(image_path, size=(100, 100)):
    """
    Extracts features from an image for disease classification
    Features include: color histograms, texture, edges
    """
    try:
        # Read image
        img = cv2.imread(image_path)
        if img is None:
            return None
        
        # Resize
        img = cv2.resize(img, size)
        
        # Convert to HSV for better color analysis
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        # Extract features
        features = []
        
        # 1. Color histogram (HSV)
        h_hist = cv2.calcHist([hsv], [0], None, [16], [0, 180])
        s_hist = cv2.calcHist([hsv], [1], None, [16], [0, 256])
        v_hist = cv2.calcHist([hsv], [2], None, [16], [0, 256])
        
        features.extend(h_hist.flatten()[:10])
        features.extend(s_hist.flatten()[:10])
        features.extend(v_hist.flatten()[:10])
        
        # 2. Grayscale features
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        gray_hist = cv2.calcHist([gray], [0], None, [16], [0, 256])
        features.extend(gray_hist.flatten()[:10])
        
        # 3. Edge detection (Canny)
        edges = cv2.Canny(gray, 100, 200)
        edge_count = np.sum(edges > 0)
        features.append(edge_count / (size[0] * size[1]))
        
        # 4. Mean and std of pixel values
        features.append(np.mean(gray) / 255.0)
        features.append(np.std(gray) / 255.0)
        
        # Pad to fixed size
        features = np.array(features[:50])
        if len(features) < 50:
            features = np.pad(features, (0, 50 - len(features)), mode='constant')
        
        return features
    
    except Exception as e:
        print(f"Error extracting features: {e}")
        return None

def create_dummy_training_data():
    """
    Creates synthetic training data for the model
    In production, train with real labeled disease images
    """
    print("[*] Creating synthetic training data...")
    
    # Create 5 disease classes
    disease_names = ['Leaf Spot', 'Powdery Mildew', 'Rust', 'Blight', 'Healthy']
    
    # Generate synthetic feature vectors (100 samples per class)
    X_train = []
    y_train = []
    
    for class_idx, disease in enumerate(disease_names):
        # Generate random features with some class-specific patterns
        base_features = np.random.rand(100, 50) * 0.3 + (class_idx * 0.1)
        X_train.extend(base_features)
        y_train.extend([disease] * 100)
    
    X_train = np.array(X_train)
    y_train = np.array(y_train)
    
    print(f"[+] Created {X_train.shape[0]} training samples")
    
    return X_train, y_train, disease_names

def train_disease_model(X_train, y_train):
    """
    Trains a Random Forest classifier for disease detection
    """
    print("[*] Training disease detection model...")
    
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=15,
        random_state=42,
        n_jobs=-1,
        verbose=1
    )
    
    model.fit(X_train, y_train)
    
    accuracy = model.score(X_train, y_train)
    print(f"[+] Training accuracy: {accuracy:.2%}")
    
    return model

def save_model(model, diseases, output_dir='./'):
    """
    Saves the trained model and disease labels
    """
    print(f"[*] Saving model to {output_dir}...")
    
    # Save model
    model_path = os.path.join(output_dir, 'disease_detection_model.joblib')
    joblib.dump(model, model_path)
    
    # Save disease classes
    classes_path = os.path.join(output_dir, 'disease_classes.joblib')
    joblib.dump(diseases, classes_path)
    
    print(f"[+] Model saved: {model_path}")
    print(f"[+] Classes saved: {classes_path}")
    
    return model_path, classes_path

if __name__ == '__main__':
    print("=" * 60)
    print("Crop Disease Detection Model Builder")
    print("=" * 60)
    
    # Create and train model
    X_train, y_train, diseases = create_dummy_training_data()
    
    model = train_disease_model(X_train, y_train)
    print(f"[+] Model created with {model.n_estimators} decision trees")
    
    # Save model
    save_model(model, diseases, output_dir='.')
    
    print("\n" + "=" * 60)
    print("Model creation complete!")
    print("=" * 60)
    print("\nDisease Classes:")
    for i, disease in enumerate(diseases):
        print(f"  {i}: {disease}")
    
    print("\nNext steps:")
    print("1. Update disease detection server (already configured)")
    print("2. Run: python disease_detection_server.py")
    print("3. Upload images via web interface at http://localhost:3001")
