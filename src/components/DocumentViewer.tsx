import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  ArrowLeft, 
  Copy, 
  Shield, 
  ShieldCheck, 
  CreditCard, 
  FileText, 
  BookOpen,
  Trash2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DocumentData } from "./DocumentCard";

interface DocumentViewerProps {
  document: DocumentData;
  onBack: () => void;
  onVerify: (document: DocumentData) => void;
  onDelete: (documentId: string) => void;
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

const formatFieldName = (key: string) => {
  return key.replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .replace(/_/g, ' ');
};

export const DocumentViewer = ({ document, onBack, onVerify, onDelete }: DocumentViewerProps) => {
  const { toast } = useToast();
  const Icon = getDocumentIcon(document.type);

  const copyToClipboard = async (text: string, label: string) => {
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
    }
  };

  const copyAllData = async () => {
    const formattedData = Object.entries(document.extractedData)
      .filter(([_, value]) => value)
      .map(([key, value]) => `${formatFieldName(key)}: ${value}`)
      .join('\n');
    
    await copyToClipboard(formattedData, 'All document data');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            document.isVerified ? 'bg-verified/10' : 'bg-unverified/10'
          }`}>
            <Icon className={`h-6 w-6 ${
              document.isVerified ? 'text-verified' : 'text-unverified'
            }`} />
          </div>
          <div>
            <h1 className="text-xl font-bold">{document.type}</h1>
            <p className="text-muted-foreground">{document.country}</p>
          </div>
        </div>
      </div>

      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">Document Status</CardTitle>
          <Badge variant={document.isVerified ? "default" : "secondary"} className={
            document.isVerified 
              ? "bg-verified text-verified-foreground" 
              : "bg-unverified text-unverified-foreground"
          }>
            {document.isVerified ? (
              <>
                <ShieldCheck className="h-4 w-4 mr-1" />
                Verified
              </>
            ) : (
              <>
                <Shield className="h-4 w-4 mr-1" />
                Unverified
              </>
            )}
          </Badge>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Captured on {new Date(document.capturedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">Extracted Information</CardTitle>
          <Button variant="outline" size="sm" onClick={copyAllData}>
            <Copy className="h-4 w-4 mr-1" />
            Copy All
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(document.extractedData)
            .filter(([_, value]) => value)
            .map(([key, value], index) => (
              <div key={key}>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{formatFieldName(key)}</p>
                    <p className="text-sm text-muted-foreground">{value}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(value, formatFieldName(key))}
                    className="shrink-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                {index < Object.entries(document.extractedData).filter(([_, v]) => v).length - 1 && (
                  <Separator className="my-2" />
                )}
              </div>
            ))}
        </CardContent>
      </Card>

      {!document.isVerified && (
        <Card className="shadow-card border-unverified/20">
          <CardContent className="p-6 text-center space-y-4">
            <Shield className="h-12 w-12 text-unverified mx-auto" />
            <div>
              <h3 className="font-semibold">Document Not Verified</h3>
              <p className="text-sm text-muted-foreground">
                Verify this document using face recognition for added security
              </p>
            </div>
            <Button 
              variant="verified" 
              onClick={() => onVerify(document)}
              className="w-full"
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Verify with Face Recognition
            </Button>
          </CardContent>
        </Card>
      )}

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="w-full">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Document
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this document? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => onDelete(document.id)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};