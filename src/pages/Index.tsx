import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  Camera, 
  Shield, 
  ShieldCheck, 
  Search, 
  Plus,
  FileText,
  Filter
} from "lucide-react";
import { DocumentCard, DocumentData } from "@/components/DocumentCard";
import { CaptureInterface } from "@/components/CaptureInterface";
import { DocumentViewer } from "@/components/DocumentViewer";
import { FaceVerification } from "@/components/FaceVerification";

type ViewState = 'home' | 'capture' | 'viewer' | 'verification';

const Index = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [selectedDocument, setSelectedDocument] = useState<DocumentData | null>(null);
  const [documents, setDocuments] = useState<DocumentData[]>([
    {
      id: '1',
      type: 'National Identity Card',
      country: 'Pakistan',
      isVerified: true,
      capturedAt: '2024-01-15T10:30:00Z',
      extractedData: {
        DocumentType: 'National Identity Card',
        Country: 'Pakistan',
        Name: 'AHMAD HASSAN',
        FatherName: 'MUHAMMAD HASSAN',
        Gender: 'Male',
        DOB: '15-06-1990',
        ID_Number: '12345-1234567-1'
      }
    },
    {
      id: '2',
      type: 'Driving Licence',
      country: 'Malaysia',
      isVerified: false,
      capturedAt: '2024-01-10T14:20:00Z',
      extractedData: {
        DocumentType: 'Driving Licence',
        Country: 'Malaysia',
        Name: 'LIM WEI MING',
        DOB: '22-08-1985',
        Licence_No: '123456789012',
        Gender: 'Male'
      }
    }
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const handleDocumentCaptured = (extractedData: any) => {
    const newDocument: DocumentData = {
      id: Date.now().toString(),
      type: extractedData.DocumentType,
      country: extractedData.Country,
      isVerified: false,
      capturedAt: new Date().toISOString(),
      extractedData
    };
    
    setDocuments(prev => [newDocument, ...prev]);
    setCurrentView('home');
  };

  const handleDocumentView = (document: DocumentData) => {
    setSelectedDocument(document);
    setCurrentView('viewer');
  };

  const handleDocumentVerify = (document: DocumentData) => {
    setSelectedDocument(document);
    setCurrentView('verification');
  };

  const handleDocumentVerified = (verifiedDocument: DocumentData) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === verifiedDocument.id ? verifiedDocument : doc
      )
    );
    setCurrentView('viewer');
  };

  const handleDocumentDelete = (documentId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
    setCurrentView('home');
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.extractedData.Name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.country.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'verified' && doc.isVerified) ||
                      (activeTab === 'unverified' && !doc.isVerified);
    
    return matchesSearch && matchesTab;
  });

  const verifiedCount = documents.filter(doc => doc.isVerified).length;
  const unverifiedCount = documents.filter(doc => !doc.isVerified).length;

  if (currentView === 'capture') {
    return (
      <div className="min-h-screen bg-gradient-surface p-4">
        <div className="max-w-md mx-auto">
          <CaptureInterface onDocumentCaptured={handleDocumentCaptured} />
        </div>
      </div>
    );
  }

  if (currentView === 'viewer' && selectedDocument) {
    return (
      <div className="min-h-screen bg-gradient-surface p-4">
        <div className="max-w-md mx-auto">
          <DocumentViewer 
            document={selectedDocument}
            onBack={() => setCurrentView('home')}
            onVerify={handleDocumentVerify}
            onDelete={handleDocumentDelete}
          />
        </div>
      </div>
    );
  }

  if (currentView === 'verification' && selectedDocument) {
    return (
      <div className="min-h-screen bg-gradient-surface p-4">
        <div className="max-w-md mx-auto">
          <FaceVerification 
            document={selectedDocument}
            onBack={() => setCurrentView('viewer')}
            onVerified={handleDocumentVerified}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-surface">
      {/* Header */}
      <div className="bg-gradient-primary p-6 text-primary-foreground">
        <div className="max-w-md mx-auto">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold">DocuVerify</h1>
            <p className="text-primary-foreground/80">
              Secure Document Management & Verification
            </p>
          </div>
          
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{documents.length}</div>
              <div className="text-xs text-primary-foreground/70">Total</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-verified-foreground">{verifiedCount}</div>
              <div className="text-xs text-primary-foreground/70">Verified</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-unverified-foreground">{unverifiedCount}</div>
              <div className="text-xs text-primary-foreground/70">Pending</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Quick Actions */}
        <Card className="shadow-card">
          <CardContent className="p-4">
            <Button 
              onClick={() => setCurrentView('capture')}
              variant="capture"
              className="w-full"
              size="lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Capture New Document
            </Button>
          </CardContent>
        </Card>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Document Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all" className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              All
            </TabsTrigger>
            <TabsTrigger value="verified" className="flex items-center gap-1">
              <ShieldCheck className="h-4 w-4" />
              Verified
            </TabsTrigger>
            <TabsTrigger value="unverified" className="flex items-center gap-1">
              <Shield className="h-4 w-4" />
              Pending
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4 space-y-4">
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map((document) => (
                <DocumentCard
                  key={document.id}
                  document={document}
                  onView={handleDocumentView}
                  onVerify={handleDocumentVerify}
                />
              ))
            ) : (
              <Card className="shadow-card">
                <CardContent className="p-8 text-center space-y-4">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
                  <div>
                    <h3 className="font-semibold">No Documents Found</h3>
                    <p className="text-sm text-muted-foreground">
                      {searchQuery ? 'Try adjusting your search' : 'Start by capturing your first document'}
                    </p>
                  </div>
                  {!searchQuery && (
                    <Button 
                      onClick={() => setCurrentView('capture')}
                      variant="premium"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Capture Document
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
