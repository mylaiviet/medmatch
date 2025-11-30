import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Download, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";
import { createAgreement, getProfile } from "@/lib/api";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Agreement } from "@shared/schema";

export default function Agreement() {
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);
  
  const queryParams = new URLSearchParams(window.location.search);
  const physicianId = parseInt(queryParams.get("physicianId") || "0");
  const npId = parseInt(queryParams.get("npId") || "0");

  const { data: physician } = useQuery({
    queryKey: ["profile", physicianId],
    queryFn: () => getProfile(physicianId),
    enabled: physicianId > 0,
  });

  const { data: np } = useQuery({
    queryKey: ["profile", npId],
    queryFn: () => getProfile(npId),
    enabled: npId > 0,
  });

  const [agreement, setAgreement] = useState<Agreement | null>(null);

  const createAgreementMutation = useMutation({
    mutationFn: () => createAgreement(physicianId, npId),
    onSuccess: (data) => {
      setAgreement(data);
      toast({
        title: "Agreement Generated",
        description: "Your collaboration agreement is ready for review.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Generating Agreement",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (physician && np && !agreement && !createAgreementMutation.isPending) {
      createAgreementMutation.mutate();
    }
  }, [physician, np]);

  const handleDownload = () => {
    if (!agreement || !physician || !np) return;
    
    setGenerating(true);
    
    setTimeout(() => {
      const doc = new jsPDF();
      
      // Split agreement text into lines
      const lines = agreement.agreementText.split('\n');
      let y = 20;
      
      lines.forEach((line) => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }
        
        if (line.startsWith('COLLABORATIVE PRACTICE AGREEMENT')) {
          doc.setFontSize(16);
          doc.text(line, 105, y, { align: "center" });
          y += 15;
        } else if (line.match(/^\d+\./)) {
          doc.setFontSize(12);
          doc.setFont('helvetica', 'bold');
          doc.text(line, 20, y);
          y += 8;
        } else if (line.trim()) {
          doc.setFontSize(11);
          doc.setFont('helvetica', 'normal');
          const splitText = doc.splitTextToSize(line, 170);
          doc.text(splitText, 20, y);
          y += splitText.length * 6;
        } else {
          y += 6;
        }
      });

      doc.save(`Collaboration_Agreement_${physician.fullName}_${np.fullName}.pdf`);
      
      setGenerating(false);
      toast({
        title: "Agreement Downloaded",
        description: "The PDF has been generated successfully.",
      });
    }, 1500);
  };

  if (!physician || !np) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profiles...</p>
        </div>
      </div>
    );
  }

  if (createAgreementMutation.isError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 text-destructive">
              <AlertCircle className="h-12 w-12" />
              <div>
                <h3 className="text-xl font-bold mb-2">Compliance Check Failed</h3>
                <p>{(createAgreementMutation.error as Error).message}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!agreement) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Generating agreement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Collaboration Agreement</h1>
          <p className="text-muted-foreground mt-1">Review and sign your standard collaborative practice agreement.</p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-200" data-testid="badge-compliance">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium text-sm">Compliance Check Passed</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="md:col-span-2 border shadow-lg">
          <CardHeader className="bg-muted/20 border-b">
            <CardTitle className="font-mono text-sm text-muted-foreground uppercase tracking-widest">Document Preview</CardTitle>
          </CardHeader>
          <CardContent className="p-8 font-serif text-sm leading-relaxed space-y-4 bg-white min-h-[600px] max-h-[800px] overflow-y-auto" data-testid="agreement-content">
            {agreement.agreementText.split('\n').map((line, index) => {
              if (line.startsWith('COLLABORATIVE PRACTICE AGREEMENT')) {
                return <div key={index} className="text-center font-bold text-xl underline mb-8">{line}</div>;
              } else if (line.match(/^\d+\./)) {
                return <h3 key={index} className="font-bold uppercase text-xs mt-6">{line}</h3>;
              } else if (line.trim()) {
                return <p key={index}>{line}</p>;
              }
              return <div key={index} className="h-2"></div>;
            })}
            
            <div className="mt-12 pt-12 border-t flex justify-between">
              <div className="space-y-4 w-1/3">
                <div className="border-b border-black h-8"></div>
                <p className="text-xs text-center uppercase">Signature of Physician</p>
                <p className="text-xs text-center text-muted-foreground">{physician.fullName}</p>
              </div>
              <div className="space-y-4 w-1/3">
                <div className="border-b border-black h-8"></div>
                <p className="text-xs text-center uppercase">Signature of Nurse Practitioner</p>
                <p className="text-xs text-center text-muted-foreground">{np.fullName}</p>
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
                This agreement has been auto-generated based on the profile matches and state regulations for <strong>{np.location}</strong>.
              </p>
              <Button className="w-full" size="lg" onClick={handleDownload} disabled={generating} data-testid="button-download">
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
                <li>Send signed copy to {physician.fullName}</li>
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
