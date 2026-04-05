"""
Test script for disease detection
Creates a sample test image and uploads it to the disease detection API
"""

import requests
import numpy as np
from PIL import Image, ImageDraw
import os

def create_test_image(filename='test_leaf.jpg'):
    """
    Creates a test image simulating a diseased leaf
    """
    print("[*] Creating test image...")
    
    # Create a test image with PIL
    img = Image.new('RGB', (300, 300), color=(100, 150, 100))
    draw = ImageDraw.Draw(img)
    
    # Add some brown spots to simulate disease
    for i in range(5):
        x = np.random.randint(50, 250)
        y = np.random.randint(50, 250)
        draw.ellipse([x-20, y-20, x+20, y+20], fill=(70, 100, 100))
    
    # Save the test image
    img.save(filename, 'JPEG')
    print(f"[+] Test image created: {filename}")
    
    return filename

def upload_image(image_path, server_url='http://127.0.0.1:5000'):
    """
    Uploads image to disease detection API
    """
    print(f"[*] Uploading image to {server_url}/predict...")
    
    if not os.path.exists(image_path):
        print(f"[-] Image file not found: {image_path}")
        return None
    
    try:
        with open(image_path, 'rb') as f:
            files = {'image': f}
            response = requests.post(f'{server_url}/predict', files=files)
        
        if response.status_code == 200:
            result = response.json()
            print("[+] Disease detection successful!")
            return result
        else:
            print(f"[-] Error: {response.status_code}")
            print(response.json())
            return None
    
    except Exception as e:
        print(f"[-] Error uploading image: {e}")
        return None

def print_result(result):
    """
    Prints the disease detection result
    """
    if result is None:
        print("[-] No result to display")
        return
    
    print("\n" + "=" * 70)
    print("DISEASE DETECTION RESULT")
    print("=" * 70)
    
    print(f"\n[DISEASE IDENTIFIED]")
    print(f"  Disease: {result.get('disease', 'Unknown')}")
    print(f"  Confidence: {result.get('confidence', 0):.1%}")
    print(f"  Severity Level: {result.get('severity', 'Unknown')}")
    
    print(f"\n[SYMPTOMS]")
    print(f"  {result.get('symptoms', 'Unknown symptoms')}")
    
    print(f"\n[WHAT YOU SHOULD DO - TREATMENT PLAN]")
    treatment = result.get('treatment', result.get('recommendation', 'N/A'))
    print(f"  {treatment}")
    
    print("\n" + "=" * 70)

if __name__ == '__main__':
    print("[*] Disease Detection API Test")
    print("[*] Make sure the server is running on http://127.0.0.1:5000")
    
    # Create test image
    test_image = create_test_image()
    
    # Upload and get prediction
    result = upload_image(test_image)
    
    # Display result
    if result:
        print_result(result)
        print("\n[+] Test successful! Disease detector is working.")
    else:
        print("\n[-] Test failed. Check if server is running.")
    
    # Clean up
    if os.path.exists(test_image):
        os.remove(test_image)
        print(f"[*] Cleaned up test image")
