import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, BookOpen } from "lucide-react";

interface Chapter {
  id: string;
  name: string;
  chapter_number: number;
  subject_id: string;
}

interface Note {
  id: string;
  title: string;
  content: string | null;
  created_at: string;
}

const ChapterNotes = () => {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!chapterId) return;

      const [chapterRes, notesRes] = await Promise.all([
        supabase.from("chapters").select("*").eq("id", chapterId).single(),
        supabase
          .from("notes")
          .select("*")
          .eq("chapter_id", chapterId)
          .order("created_at"),
      ]);

      if (chapterRes.data) setChapter(chapterRes.data);
      if (notesRes.data) {
        setNotes(notesRes.data);
        if (notesRes.data.length === 1) setSelectedNote(notesRes.data[0]);
      }
      setLoading(false);
    };
    fetchData();
  }, [chapterId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Render markdown-like content simply
  const renderContent = (content: string) => {
    return content.split("\n").map((line, i) => {
      if (line.startsWith("# "))
        return <h1 key={i} className="text-xl font-bold mt-6 mb-2">{line.slice(2)}</h1>;
      if (line.startsWith("## "))
        return <h2 key={i} className="text-lg font-semibold mt-5 mb-2 text-primary">{line.slice(3)}</h2>;
      if (line.startsWith("- "))
        return <li key={i} className="ml-4 text-sm leading-relaxed">{renderInline(line.slice(2))}</li>;
      if (line.trim() === "") return <div key={i} className="h-2" />;
      return <p key={i} className="text-sm leading-relaxed">{renderInline(line)}</p>;
    });
  };

  const renderInline = (text: string) => {
    // Simple bold parsing
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) =>
      i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (selectedNote && notes.length > 1) {
                setSelectedNote(null);
              } else {
                navigate(`/subject/${chapter?.subject_id}`);
              }
            }}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-sm font-bold leading-tight">
              {selectedNote ? selectedNote.title : `Ch ${chapter?.chapter_number}: ${chapter?.name}`}
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {selectedNote ? (
          <div className="prose-sm">
            {selectedNote.content ? renderContent(selectedNote.content) : (
              <p className="text-muted-foreground text-sm">No content yet.</p>
            )}
          </div>
        ) : notes.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">No notes added yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {notes.map((note) => (
              <Card
                key={note.id}
                className="cursor-pointer border-0 shadow-sm hover:shadow-md transition-shadow"
                onClick={() => setSelectedNote(note)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10">
                    <FileText className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{note.title}</h3>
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

export default ChapterNotes;
