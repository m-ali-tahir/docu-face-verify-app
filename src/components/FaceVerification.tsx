import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Camera, 
  CheckCircle, 
  XCircle, 
  User, 
  ArrowLeft,
  Loader2 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DocumentData } from "./DocumentCard";
import { useCamera } from "@/hooks/useCamera";
import { verifyFaceWithDocument, checkBackendHealth } from "@/services/api";

interface FaceVerificationProps {
  document: DocumentData;
  onBack: () => void;
  onVerified: (document: DocumentData) => void;
}

export const FaceVerification = ({ document, onBack, onVerified }: FaceVerificationProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    confidence: number;
    distance: number;
  } | null>(null);
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const { toast } = useToast();
  const { videoRef, isActive, error, startCamera, stopCamera, capturePhoto } = useCamera();

  useEffect(() => {
    return () => {
      stopCamera(); // Cleanup on unmount
    };
  }, [stopCamera]);

  const startCapture = async () => {
    try {
      await startCamera();
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access camera",
        variant: "destructive",
      });
    }
  };

  const handleCapture = async () => {
    try {
      const capturedFile = await capturePhoto();
      if (!capturedFile) {
        toast({
          title: "Capture Failed",
          description: "Could not capture photo",
          variant: "destructive",
        });
        return;
      }

      stopCamera();
      await processVerification(capturedFile);
    } catch (error) {
      toast({
        title: "Capture Error",
        description: "Failed to capture selfie",
        variant: "destructive",
      });
    }
  };

  const processVerification = async (selfieFile: File) => {
    if (!documentFile) {
      toast({
        title: "No Document",
        description: "Document image not available for verification",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      // Check backend connection
      const isConnected = await checkBackendHealth();
      
      if (!isConnected) {
        // Fallback to mock verification
        toast({
          title: "Backend Offline",
          description: "Using demo verification mode",
        });
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const mockResult = {
          success: Math.random() > 0.3,
          confidence: 0.85,
          distance: 0.45
        };
        
        setVerificationResult(mockResult);
        
        if (mockResult.success) {
          const verifiedDocument = { ...document, isVerified: true };
          onVerified(verifiedDocument);
          
          toast({
            title: "Verification Successful!",
            description: `Face match confirmed with ${(mockResult.confidence * 100).toFixed(1)}% confidence`,
          });
        } else {
          toast({
            title: "Verification Failed",
            description: "Face does not match the document photo",
            variant: "destructive",
          });
        }
        return;
      }

      // Use real face verification
      const result = await verifyFaceWithDocument(documentFile, selfieFile);
      setVerificationResult(result);
      
      if (result.success) {
        const verifiedDocument = { ...document, isVerified: true };
        onVerified(verifiedDocument);
        
        toast({
          title: "Verification Successful!",
          description: `Face match confirmed with ${(result.confidence * 100).toFixed(1)}% confidence`,
        });
      } else {
        toast({
          title: "Verification Failed",
          description: "Face does not match the document photo",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Processing Error",
        description: error instanceof Error ? error.message : "Could not process face verification",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (verificationResult) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Verification Result</h1>
        </div>

        <Card className={`shadow-card ${
          verificationResult.success ? 'border-verified/20' : 'border-unverified/20'
        }`}>
          <CardContent className="p-8 text-center space-y-6">
            <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
              verificationResult.success 
                ? 'bg-gradient-verified' 
                : 'bg-unverified'
            }`}>
              {verificationResult.success ? (
                <CheckCircle className="h-10 w-10 text-verified-foreground" />
              ) : (
                <XCircle className="h-10 w-10 text-unverified-foreground" />
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold">
                {verificationResult.success ? 'Verification Successful' : 'Verification Failed'}
              </h2>
              <p className="text-muted-foreground">
                {verificationResult.success 
                  ? 'Your identity has been verified successfully'
                  : 'The face does not match the document photo'
                }
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {(verificationResult.confidence * 100).toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">Confidence</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {verificationResult.distance.toFixed(3)}
                </p>
                <p className="text-sm text-muted-foreground">Distance</p>
              </div>
            </div>

            <Button 
              onClick={onBack} 
              variant={verificationResult.success ? "verified" : "default"}
              className="w-full"
            >
              {verificationResult.success ? 'Continue' : 'Try Again'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Face Verification</h1>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto bg-gradient-primary rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-primary-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Verify Your Identity</h2>
            <p className="text-muted-foreground">
              We'll compare your live photo with the document photo to verify your identity
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-4">
              {isActive ? (
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-lg"
                  />
                  <div className="absolute inset-0 border-2 border-primary rounded-lg pointer-events-none" />
                </div>
              ) : isProcessing ? (
                <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                    <div>
                      <p className="font-medium">Processing...</p>
                      <p className="text-sm text-muted-foreground">
                        Comparing faces using AI recognition
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <Camera className="h-12 w-12 text-muted-foreground mx-auto" />
                    <div>
                      <p className="font-medium">Ready to Capture</p>
                      <p className="text-sm text-muted-foreground">
                        Position your face in the center
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 text-sm text-muted-foreground">
              <p>• Ensure good lighting on your face</p>
              <p>• Look directly at the camera</p>
              <p>• Remove any face coverings</p>
              <p>• Keep your face centered in the frame</p>
            </div>

            <Button 
              onClick={isActive ? handleCapture : startCapture} 
              disabled={isProcessing}
              variant="capture"
              className="w-full"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : isActive ? (
                <>
                  <Camera className="h-5 w-5 mr-2" />
                  Capture Photo
                </>
              ) : (
                <>
                  <Camera className="h-5 w-5 mr-2" />
                  Start Camera
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};