import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Upload, Scan, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { extractDocumentFields, checkBackendHealth } from "@/services/api";

interface CaptureInterfaceProps {
  onDocumentCaptured: (extractedData: any) => void;
}

export const CaptureInterface = ({ onDocumentCaptured }: CaptureInterfaceProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setCapturedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setIsProcessing(true);
    
    try {
      // Check backend connection first
      const isConnected = await checkBackendHealth();
      setIsBackendConnected(isConnected);
      
      if (!isConnected) {
        // Fallback to mock data if backend is not available
        toast({
          title: "Backend Offline",
          description: "Using demo mode with sample data",
          variant: "default",
        });
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const mockData = {
          DocumentType: 'National Identity Card',
          Country: 'Pakistan',
          Name: 'AHMAD HASSAN',
          FatherName: 'MUHAMMAD HASSAN',
          Gender: 'Male',
          DOB: '15-06-1990',
          ID_Number: '12345-1234567-1'
        };

        onDocumentCaptured(mockData);
        return;
      }

      // Use real OCR backend
      const extractedData = await extractDocumentFields(file);
      onDocumentCaptured(extractedData);
      
      toast({
        title: "Document Processed!",
        description: "Document details extracted successfully",
      });
    } catch (error) {
      toast({
        title: "Processing Failed",
        description: error instanceof Error ? error.message : "Could not extract document details",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const openCamera = () => {
    // In a real app, this would open the device camera
    toast({
      title: "Camera Access",
      description: "Camera functionality would be implemented here",
    });
  };

  if (capturedImage && isProcessing) {
    return (
      <Card className="shadow-card animate-scale-in">
        <CardContent className="p-6 text-center space-y-4">
          <div className="relative">
            <img 
              src={capturedImage} 
              alt="Captured document" 
              className="w-full max-w-sm mx-auto rounded-lg shadow-md"
            />
            <div className="absolute inset-0 bg-primary/20 rounded-lg flex items-center justify-center">
              <div className="bg-background/90 p-4 rounded-full">
                <Scan className="h-8 w-8 text-primary animate-pulse" />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">Processing Document...</h3>
            <p className="text-sm text-muted-foreground">
              Extracting information using OCR technology
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Capture Document
        </h2>
        <p className="text-muted-foreground">
          Scan your ID card, passport, or driving license
        </p>
      </div>

      <div className="grid gap-4">
        <Card className="shadow-card hover:shadow-lg transition-all duration-200 cursor-pointer" onClick={openCamera}>
          <CardContent className="p-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-primary rounded-full flex items-center justify-center">
              <Camera className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold">Use Camera</h3>
              <p className="text-sm text-muted-foreground">
                Take a photo of your document
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-lg transition-all duration-200">
          <CardContent className="p-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-primary rounded-full flex items-center justify-center">
              <Upload className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold">Upload Image</h3>
              <p className="text-sm text-muted-foreground">
                Select an image from your device
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </CardContent>
        </Card>
      </div>

      <div className="bg-muted/30 p-4 rounded-lg space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="h-4 w-4 text-verified" />
          <span>Supports ID cards, passports, and driving licenses</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="h-4 w-4 text-verified" />
          <span>Pakistani and Malaysian documents</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <AlertCircle className="h-4 w-4 text-unverified" />
          <span>Ensure good lighting and document is clearly visible</span>
        </div>
      </div>
    </div>
  );
};