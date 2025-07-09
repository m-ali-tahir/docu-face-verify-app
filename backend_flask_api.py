"""
Flask API for OCR Document Processing & Face Verification
Integrates with your existing Python OCR code
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import io
import os
import tempfile
from PIL import Image
import cv2
import numpy as np

# Import your existing OCR functions
# Assuming your OCR code is in a file called 'ocr_processor.py'
# from ocr_processor import extract_fields, extract_face_encoding_from_doc, capture_selfie_and_verify

# For demo purposes, I'll include simplified versions here
# Replace these with imports from your actual OCR code

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "OCR API is running"})

@app.route('/api/extract-document', methods=['POST'])
def extract_document():
    """Extract fields from document image using OCR"""
    try:
        data = request.json
        if 'image' not in data:
            return jsonify({"error": "No image provided"}), 400

        # Decode base64 image
        image_data = base64.b64decode(data['image'])
        
        # Save to temporary file
        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as temp_file:
            temp_file.write(image_data)
            temp_path = temp_file.name

        try:
            # Call your existing extract_fields function
            extracted_data = extract_fields(temp_path)
            
            # Clean up temp file
            os.unlink(temp_path)
            
            return jsonify(extracted_data)
            
        except Exception as e:
            # Clean up temp file on error
            if os.path.exists(temp_path):
                os.unlink(temp_path)
            raise e
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/verify-face', methods=['POST'])
def verify_face():
    """Verify face between document and selfie"""
    try:
        data = request.json
        if 'document_image' not in data or 'selfie_image' not in data:
            return jsonify({"error": "Document image and selfie required"}), 400

        # Decode base64 images
        doc_data = base64.b64decode(data['document_image'])
        selfie_data = base64.b64decode(data['selfie_image'])
        
        # Save to temporary files
        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as doc_file:
            doc_file.write(doc_data)
            doc_path = doc_file.name

        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as selfie_file:
            selfie_file.write(selfie_data)
            selfie_path = selfie_file.name

        try:
            # Extract face encoding from document
            doc_encoding = extract_face_encoding_from_doc(doc_path)
            if doc_encoding is None:
                return jsonify({"error": "No face detected in document"}), 400

            # Load and process selfie
            selfie_image = face_recognition.load_image_file(selfie_path)
            selfie_encodings = face_recognition.face_encodings(selfie_image)
            
            if len(selfie_encodings) == 0:
                return jsonify({"error": "No face detected in selfie"}), 400

            selfie_encoding = selfie_encodings[0]
            
            # Compare faces
            matches = face_recognition.compare_faces([doc_encoding], selfie_encoding, tolerance=0.60)
            distances = face_recognition.face_distance([doc_encoding], selfie_encoding)
            
            match = matches[0] if matches else False
            distance = float(distances[0]) if len(distances) > 0 else None
            confidence = max(0.0, 1.0 - distance) if distance is not None else 0.0
            
            # Clean up temp files
            os.unlink(doc_path)
            os.unlink(selfie_path)
            
            return jsonify({
                "success": match,
                "confidence": confidence,
                "distance": distance
            })
            
        except Exception as e:
            # Clean up temp files on error
            if os.path.exists(doc_path):
                os.unlink(doc_path)
            if os.path.exists(selfie_path):
                os.unlink(selfie_path)
            raise e
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Add your existing OCR functions here or import them
# This is where you'd put your extract_fields, extract_face_encoding_from_doc functions
# For now, I'll add placeholder functions that you can replace

def extract_fields(image_path: str) -> dict:
    """
    Replace this with your actual extract_fields function
    """
    # This is a placeholder - replace with your actual function
    return {
        'DocumentType': 'National Identity Card',
        'Country': 'Pakistan',
        'Name': 'SAMPLE NAME',
        'FatherName': 'SAMPLE FATHER',
        'Gender': 'Male',
        'DOB': '15-06-1990',
        'ID_Number': '12345-1234567-1'
    }

def extract_face_encoding_from_doc(image_path: str):
    """
    Replace this with your actual extract_face_encoding_from_doc function
    """
    # Placeholder - replace with your actual function
    import face_recognition
    image = face_recognition.load_image_file(image_path)
    encodings = face_recognition.face_encodings(image)
    return encodings[0] if encodings else None

if __name__ == '__main__':
    # Make sure to install required packages:
    # pip install flask flask-cors pillow opencv-python face-recognition paddlepaddle paddleocr
    app.run(debug=True, host='0.0.0.0', port=8000)