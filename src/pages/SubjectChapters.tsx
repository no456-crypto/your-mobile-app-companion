import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, FileText } from "lucide-react";

interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface Chapter {
  id: string;
  name: string;
  chapter_number: number;
}

const SubjectChapters = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!subjectId) return;

      const [subjectRes, chaptersRes] = await Promise.all([
        supabase.from("subjects").select("*").eq("id", subjectId).single(),
        supabase
          .from("chapters")
          .select("*")
          .eq("subject_id", subjectId)
          .order("chapter_number"),
      ]);

      if (subjectRes.data) setSubject(subjectRes.data);
      if (chaptersRes.data) setChapters(chaptersRes.data);
      setLoading(false);
    };
    fetchData();
  }, [subjectId]);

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
            <span className="text-xl">{subject?.icon}</span>
            <h1 className="text-lg font-bold">{subject?.name}</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-2">
        <p className="text-sm text-muted-foreground mb-4">
          {chapters.length} chapters
        </p>

        {chapters.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">No chapters added yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {chapters.map((chapter) => (
              <Card
                key={chapter.id}
                className="cursor-pointer border-0 shadow-sm hover:shadow-md transition-shadow"
                onClick={() => navigate(`/chapter/${chapter.id}`)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-sm">
                    {chapter.chapter_number}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{chapter.name}</h3>
                  </div>
                  <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default SubjectChapters;
