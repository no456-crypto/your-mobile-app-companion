import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";

interface Textbook {
  id: string;
  title: string;
  file_path: string;
}

const TextbookViewer = () => {
  const { textbookId } = useParams();
  const navigate = useNavigate();
  const [textbook, setTextbook] = useState<Textbook | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTextbook = async () => {
      if (!textbookId) return;

      const { data } = await supabase
        .from("textbooks")
        .select("*")
        .eq("id", textbookId)
        .single();

      if (data) {
        setTextbook(data);
        const { data: signedData } = await supabase.storage
          .from("textbooks")
          .createSignedUrl(data.file_path, 3600);
        if (signedData) setPdfUrl(signedData.signedUrl);
      }
      setLoading(false);
    };
    fetchTextbook();
  }, [textbookId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!textbook || !pdfUrl) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Textbook not found</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/textbooks")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-sm font-bold truncate max-w-[200px] sm:max-w-none">
              {textbook.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <a href={pdfUrl} download>
                <Download className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1">
        <iframe
          src={`${pdfUrl}#toolbar=1&navpanes=0`}
          className="h-full w-full border-0"
          title={textbook.title}
        />
      </div>
    </div>
  );
};

export default TextbookViewer;
