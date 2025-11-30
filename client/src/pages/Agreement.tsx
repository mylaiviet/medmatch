import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download, CheckCircle, Loader2 } from "lucide-react";
import { jsPDF } from "jspdf";
import { mockPhysicians, mockNPs } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

export default function Agreement() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);
  
  // Parse query params manually since wouter doesn't have a built-in hook for it
  const queryParams = new URLSearchParams(window.location.search);
  const partnerId = queryParams.get("partner");
  
  const partner = mockPhysicians.find(p => p.id === partnerId) || mockPhysicians[0];
  const currentUser = mockNPs[0]; // Mock current user

  const handleDownload = () => {
    setGenerating(true);
    
    // Simulate delay for realism
    setTimeout(() => {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.text("COLLABORATIVE PRACTICE AGREEMENT", 105, 20, { align: "center" });
      
      // Content
      doc.setFontSize(12);
      doc.text(`This Agreement is made this ${new Date().toLocaleDateString()} by and between:`, 20, 40);
      
      doc.setFontSize(14);
      doc.text(`Physician: ${partner.name}`, 20, 55);
      doc.text(`Nurse Practitioner: ${currentUser.name}`, 20, 65);
      
      doc.setFontSize(12);
      doc.text("1. PURPOSE", 20, 85);
      doc.text("The purpose of this agreement is to establish a collaborative relationship", 20, 95);
      doc.text("in accordance with state regulations regarding prescriptive authority and", 20, 102);
      doc.text("scope of practice.", 20, 109);
      
      doc.text("2. LOCATION OF PRACTICE", 20, 125);
      doc.text(`Primary practice location: ${currentUser.location}`, 20, 135);
      
      doc.text("3. SCOPE OF COLLABORATION", 20, 150);
      doc.text(`Both parties agree to collaborate in the specialty of ${currentUser.specialty}.`, 20, 160);
      doc.text(`Consultation shall be available via: ${currentUser.collaborationType === 'Remote' ? 'Telecommunication' : 'In-person and Phone'}.`, 20, 170);

      doc.save("Collaboration_Agreement.pdf");
      
      setGenerating(false);
      toast({
        title: "Agreement Downloaded",
        description: "The PDF has been generated successfully.",
      });
    }, 1500);
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Collaboration Agreement</h1>
          <p className="text-muted-foreground mt-1">Review and sign your standard collaborative practice agreement.</p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-200">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium text-sm">Compliance Check Passed</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="md:col-span-2 border shadow-lg">
          <CardHeader className="bg-muted/20 border-b">
            <CardTitle className="font-mono text-sm text-muted-foreground uppercase tracking-widest">Document Preview</CardTitle>
          </CardHeader>
          <CardContent className="p-8 font-serif text-sm leading-relaxed space-y-6 bg-white min-h-[600px]">
            <div className="text-center font-bold text-xl underline mb-8">COLLABORATIVE PRACTICE AGREEMENT</div>
            
            <p>
              This Collaborative Practice Agreement ("Agreement") is entered into on <strong>{new Date().toLocaleDateString()}</strong>, 
              by and between <strong>{partner.name}</strong> ("Collaborating Physician") and <strong>{currentUser.name}</strong> ("Nurse Practitioner").
            </p>

            <div className="space-y-2">
              <h3 className="font-bold uppercase text-xs">1. Purpose</h3>
              <p>
                The purpose of this Agreement is to define the working relationship and parameters of collaboration 
                between the Physician and the Nurse Practitioner in accordance with state laws and regulations 
                governing the practice of advanced practice nursing.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold uppercase text-xs">2. Scope of Practice</h3>
              <p>
                The Nurse Practitioner shall provide patient care services within their education, training, and certification 
                in the specialty of <strong>{currentUser.specialty}</strong>. The Physician shall be available for consultation 
                regarding diagnosis, treatment planning, and prescribing matters.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold uppercase text-xs">3. Prescriptive Authority</h3>
              <p>
                The Nurse Practitioner may prescribe medications, including controlled substances (Schedules III-V), 
                in accordance with the Nurse Practitioner's DEA registration (verified) and state regulations.
              </p>
            </div>
            
            <div className="mt-12 pt-12 border-t flex justify-between">
              <div className="space-y-4 w-1/3">
                <div className="border-b border-black h-8"></div>
                <p className="text-xs text-center uppercase">Signature of Physician</p>
              </div>
              <div className="space-y-4 w-1/3">
                <div className="border-b border-black h-8"></div>
                <p className="text-xs text-center uppercase">Signature of Nurse Practitioner</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Action Required</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This agreement has been auto-generated based on the profile matches and state regulations for <strong>{currentUser.location}</strong>.
              </p>
              <Button className="w-full" size="lg" onClick={handleDownload} disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" /> Download PDF
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                By downloading, you acknowledge that this is a binding legal template.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="pt-6">
              <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" /> Next Steps
              </h4>
              <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside">
                <li>Download and sign the agreement</li>
                <li>Send signed copy to {partner.name}</li>
                <li>Upload signed copy to your dashboard</li>
                <li>Wait for final state board approval</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
