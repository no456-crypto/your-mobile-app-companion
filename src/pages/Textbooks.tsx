import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, FileText } from "lucide-react";

interface Textbook {
  id: string;
  title: string;
  description: string | null;
  file_path: string;
  subject_id: string | null;
  subjects?: { name: string; icon: string } | null;
}

const Textbooks = () => {
  const navigate = useNavigate();
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTextbooks = async () => {
      const { data } = await supabase
        .from("textbooks")
        .select("*, subjects(name, icon)")
        .order("created_at", { ascending: false });
      if (data) setTextbooks(data);
      setLoading(false);
    };
    fetchTextbooks();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-bold">Textbooks</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {textbooks.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No textbooks uploaded yet</p>
              <p className="text-xs text-muted-foreground mt-1">Textbooks will appear here once added by admin</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {textbooks.map((book) => (
              <Card
                key={book.id}
                className="cursor-pointer border-0 shadow-sm hover:shadow-md transition-shadow"
                onClick={() => navigate(`/textbook/${book.id}`)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-destructive/10">
                    <FileText className="h-6 w-6 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{book.title}</h3>
                    {book.subjects && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {book.subjects.icon} {book.subjects.name}
                      </p>
                    )}
                    {book.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{book.description}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Textbooks;
