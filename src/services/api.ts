const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-url.com/api' 
  : 'http://localhost:8000/api';

export interface ExtractedData {
  DocumentType: string;
  Country: string;
  Name?: string;
  FatherName?: string;
  Gender?: string;
  DOB?: string;
  ID_Number?: string;
  Licence_No?: string;
  Passport_No?: string;
  IC_Number?: string;
  Issue_Date?: string;
  Expiry_Date?: string;
  VehicleClass?: string;
  Nationality?: string;
}

export interface VerificationResult {
  success: boolean;
  confidence: number;
  distance: number;
}

// Convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result as string;
      resolve(base64.split(',')[1]); // Remove data:image/jpeg;base64, prefix
    };
    reader.onerror = error => reject(error);
  });
};

// Extract document fields using OCR
export const extractDocumentFields = async (file: File): Promise<ExtractedData> => {
  try {
    const base64Image = await fileToBase64(file);
    
    const response = await fetch(`${API_BASE_URL}/extract-document`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: base64Image,
        filename: file.name
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error extracting document fields:', error);
    throw new Error('Failed to extract document fields. Please try again.');
  }
};

// Verify face against document
export const verifyFaceWithDocument = async (
  documentFile: File, 
  selfieFile: File
): Promise<VerificationResult> => {
  try {
    const [docBase64, selfieBase64] = await Promise.all([
      fileToBase64(documentFile),
      fileToBase64(selfieFile)
    ]);

    const response = await fetch(`${API_BASE_URL}/verify-face`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        document_image: docBase64,
        selfie_image: selfieBase64
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error verifying face:', error);
    throw new Error('Failed to verify face. Please try again.');
  }
};

// Health check for backend connection
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};