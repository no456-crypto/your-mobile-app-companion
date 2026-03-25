import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Brain, FileText, HelpCircle, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import React from "react";

const renderBold = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i} className="text-primary font-semibold">{part.slice(2, -2)}</strong>
      : <React.Fragment key={i}>{part}</React.Fragment>
  );
};

interface Subject {
  id: string;
  name: string;
  icon: string;
}

interface Chapter {
  id: string;
  subject_id: string;
  name: string;
  chapter_number: number;
}

const AI_TOOLS = [
  { id: "flashcards", label: "Flashcards", icon: Brain, description: "Generate Q&A flashcards for quick revision" },
  { id: "summary", label: "Summary", icon: FileText, description: "Get a concise chapter summary" },
  { id: "important-questions", label: "Important Questions", icon: HelpCircle, description: "Exam-focused important questions with answers" },
] as const;

const AITools = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [selectedTool, setSelectedTool] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from("subjects").select("id, name, icon").order("sort_order").then(({ data }) => {
      if (data) setSubjects(data);
    });
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) return;
    setSelectedChapterId("");
    supabase.from("chapters").select("*").eq("subject_id", selectedSubjectId).order("chapter_number").then(({ data }) => {
      if (data) setChapters(data);
    });
  }, [selectedSubjectId]);

  const generateContent = async () => {
    if (!selectedChapterId || !selectedTool) return;

    const chapter = chapters.find(c => c.id === selectedChapterId);
    const subject = subjects.find(s => s.id === selectedSubjectId);
    if (!chapter || !subject) return;

    setLoading(true);
    setResult("");

    try {
      const { data, error } = await supabase.functions.invoke("ai-tools", {
        body: {
          type: selectedTool,
          chapterName: chapter.name,
          subjectName: subject.name,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data.content);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate content");
    } finally {
      setLoading(false);
    }
  };

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);
  const selectedChapter = chapters.find(c => c.id === selectedChapterId);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-bold">AI Study Tools</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Selection */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Select Chapter</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select value={selectedSubjectId} onValueChange={setSelectedSubjectId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.icon} {s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedSubjectId && (
              <Select value={selectedChapterId} onValueChange={setSelectedChapterId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose chapter" />
                </SelectTrigger>
                <SelectContent>
                  {chapters.map(c => (
                    <SelectItem key={c.id} value={c.id}>Ch {c.chapter_number}: {c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* Tools */}
        {selectedChapterId && (
          <div className="grid gap-3 sm:grid-cols-3">
            {AI_TOOLS.map(tool => (
              <Card
                key={tool.id}
                className={`cursor-pointer border-0 shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 ${selectedTool === tool.id ? "ring-2 ring-primary" : ""}`}
                onClick={() => setSelectedTool(tool.id)}
              >
                <CardContent className="p-4 text-center">
                  <tool.icon className="mx-auto h-8 w-8 text-primary mb-2" />
                  <p className="font-semibold text-sm">{tool.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{tool.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Generate Button */}
        {selectedTool && selectedChapterId && (
          <Button onClick={generateContent} disabled={loading} className="w-full" size="lg">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate {AI_TOOLS.find(t => t.id === selectedTool)?.label}
              </>
            )}
          </Button>
        )}

        {/* Result */}
        {result && (
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {AI_TOOLS.find(t => t.id === selectedTool)?.label} — {selectedSubject?.icon} {selectedChapter?.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-foreground
                prose-headings:text-foreground prose-headings:font-bold prose-headings:mt-4 prose-headings:mb-2
                prose-h2:text-base prose-h3:text-sm
                prose-p:leading-relaxed prose-p:mb-3
                prose-ul:my-2 prose-li:my-0.5
                prose-strong:text-primary prose-strong:font-semibold
                [&_hr]:my-4 [&_hr]:border-border">
                {result.split('\n').map((line, i) => {
                  if (line.startsWith('## ')) return <h2 key={i}>{line.slice(3)}</h2>;
                  if (line.startsWith('### ')) return <h3 key={i}>{line.slice(4)}</h3>;
                  if (line.startsWith('---')) return <hr key={i} />;
                  if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc">{renderBold(line.slice(2))}</li>;
                  if (line.match(/^\*\*Keywords?:\*\*/i)) return <p key={i} className="text-xs bg-primary/5 rounded-md px-3 py-1.5 mb-2 text-primary font-medium">{renderBold(line)}</p>;
                  if (line.trim() === '') return <div key={i} className="h-2" />;
                  return <p key={i}>{renderBold(line)}</p>;
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default AITools;
