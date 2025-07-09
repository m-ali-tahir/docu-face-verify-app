import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  ShieldCheck, 
  Copy, 
  Eye, 
  CreditCard, 
  FileText, 
  BookOpen,
  Calendar,
  User,
  Hash
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export interface DocumentData {
  id: string;
  type: 'National Identity Card' | 'Driving Licence' | 'Passport';
  country: string;
  isVerified: boolean;
  capturedAt: string;
  extractedData: Record<string, any>;
}

interface DocumentCardProps {
  document: DocumentData;
  onView: (document: DocumentData) => void;
  onVerify: (document: DocumentData) => void;
}

const getDocumentIcon = (type: string) => {
  switch (type) {
    case 'National Identity Card':
      return CreditCard;
    case 'Driving Licence':
      return FileText;
    case 'Passport':
      return BookOpen;
    default:
      return FileText;
  }
};

const getKeyFields = (data: Record<string, any>) => {
  const fields = [];
  if (data.Name) fields.push({ label: 'Name', value: data.Name, icon: User });
  if (data.DOB) fields.push({ label: 'DOB', value: data.DOB, icon: Calendar });
  if (data.ID_Number || data.IC_Number || data.Passport_No || data.Licence_No) {
    const idValue = data.ID_Number || data.IC_Number || data.Passport_No || data.Licence_No;
    fields.push({ label: 'ID', value: idValue, icon: Hash });
  }
  return fields.slice(0, 3);
};

export const DocumentCard = ({ document, onView, onVerify }: DocumentCardProps) => {
  const { toast } = useToast();
  const [copying, setCopying] = useState<string | null>(null);
  
  const Icon = getDocumentIcon(document.type);
  const keyFields = getKeyFields(document.extractedData);

  const copyToClipboard = async (text: string, label: string) => {
    setCopying(label);
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    } finally {
      setTimeout(() => setCopying(null), 1000);
    }
  };

  return (
    <Card className={`shadow-card hover:shadow-lg transition-all duration-200 animate-fade-in ${
      document.isVerified ? 'border-verified/20' : 'border-unverified/20'
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              document.isVerified ? 'bg-verified/10' : 'bg-unverified/10'
            }`}>
              <Icon className={`h-5 w-5 ${
                document.isVerified ? 'text-verified' : 'text-unverified'
              }`} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">{document.type}</h3>
              <p className="text-xs text-muted-foreground">{document.country}</p>
            </div>
          </div>
          <Badge variant={document.isVerified ? "default" : "secondary"} className={
            document.isVerified 
              ? "bg-verified text-verified-foreground" 
              : "bg-unverified text-unverified-foreground"
          }>
            {document.isVerified ? (
              <>
                <ShieldCheck className="h-3 w-3 mr-1" />
                Verified
              </>
            ) : (
              <>
                <Shield className="h-3 w-3 mr-1" />
                Unverified
              </>
            )}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {keyFields.map((field, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded-md">
              <div className="flex items-center gap-2">
                <field.icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{field.label}:</span>
                <span className="text-sm text-muted-foreground truncate max-w-32">
                  {field.value}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(field.value, field.label)}
                disabled={copying === field.label}
                className="h-6 w-6 p-0"
              >
                <Copy className={`h-3 w-3 ${copying === field.label ? 'animate-pulse' : ''}`} />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onView(document)}
            className="flex-1"
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          {!document.isVerified && (
            <Button 
              variant="verified" 
              size="sm" 
              onClick={() => onVerify(document)}
              className="flex-1"
            >
              <ShieldCheck className="h-4 w-4 mr-1" />
              Verify
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Captured {new Date(document.capturedAt).toLocaleDateString()}
        </p>
      </CardContent>
    </Card>
  );
};