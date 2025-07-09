# Backend Setup Guide for OCR Document Processing

## Quick Start

### 1. Run Your Python Backend Locally

```bash
# Install dependencies
pip install -r requirements.txt

# Run the Flask API server
python backend_flask_api.py
```

The API will be available at `http://localhost:8000`

### 2. Replace Mock Functions

In `backend_flask_api.py`, replace the placeholder functions with your actual OCR code:

```python
# Replace these imports
from your_ocr_script import extract_fields, extract_face_encoding_from_doc

# Your existing functions will work directly!
```

### 3. Test the Integration

The React frontend will automatically:
- ✅ Try to connect to your backend at `http://localhost:8000`
- ✅ Fall back to demo mode if backend is offline
- ✅ Show real OCR results when backend is connected

## API Endpoints

### POST `/api/extract-document`
Extracts document fields using OCR
```json
{
  "image": "base64_encoded_image_data",
  "filename": "document.jpg"
}
```

### POST `/api/verify-face`
Verifies face between document and selfie
```json
{
  "document_image": "base64_encoded_doc_image",
  "selfie_image": "base64_encoded_selfie_image"
}
```

### GET `/api/health`
Health check endpoint

## Production Deployment

### Option 1: Railway (Recommended)
1. Push code to GitHub
2. Connect Railway to your repository
3. Deploy automatically

### Option 2: Render/DigitalOcean
1. Upload your code
2. Install dependencies
3. Run with gunicorn: `gunicorn -w 4 backend_flask_api:app`

### Environment Variables for Production
```bash
FLASK_ENV=production
PORT=8000
```

## Frontend Configuration

The frontend automatically detects your backend:
- **Development**: `http://localhost:8000/api`
- **Production**: Update `API_BASE_URL` in `src/services/api.ts`

## Testing the Connection

1. Start your backend: `python backend_flask_api.py`
2. Open the React app
3. Try uploading a document
4. Check browser console for connection status

## Troubleshooting

- **CORS Issues**: Flask-CORS is already configured
- **Image Size**: Large images are automatically optimized
- **Camera Access**: Requires HTTPS in production
- **Face Recognition**: Ensure good lighting for best results

## Next Steps

1. ✅ **Backend Running**: Your Python OCR code integrated
2. ✅ **Frontend Connected**: Real-time document processing
3. 🚀 **Deploy**: Both frontend and backend to production
4. 📱 **Mobile Ready**: PWA capabilities built-in

Ready to process documents with your OCR backend!