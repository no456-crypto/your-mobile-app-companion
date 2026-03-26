import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Flame, Zap, Target, BookCheck, Loader2, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React from "react";

interface Subject { id: string; name: string; icon: string; }
interface Chapter { id: string; subject_id: string; name: string; chapter_number: number; }
interface Flashcard { q: string; a: string; }

const renderBold = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i} className="text-primary font-semibold">{part.slice(2, -2)}</strong>
      : <React.Fragment key={i}>{part}</React.Fragment>
  );
};

const renderMarkdown = (text: string) => {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) return <h2 key={i} className="font-bold text-base mt-4 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith('### ')) return <h3 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith('---')) return <hr key={i} className="my-3 border-border" />;
    if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{renderBold(line.slice(2))}</li>;
    if (line.trim() === '') return <div key={i} className="h-2" />;
    return <p key={i} className="text-sm leading-relaxed">{renderBold(line)}</p>;
  });
};

const BeastMode = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [activeTab, setActiveTab] = useState("flashcards");
  const [loading, setLoading] = useState(false);

  // Flashcard state
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  // Weak topics
  const [weakTopicInput, setWeakTopicInput] = useState("");
  const [weakResult, setWeakResult] = useState("");

  // One-shot revision
  const [revisionResult, setRevisionResult] = useState("");

  useEffect(() => {
    supabase.from("subjects").select("id, name, icon").order("sort_order").then(({ data }) => {
      if (data) setSubjects(data);
    });
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) return;
    setSelectedChapterId("");
    setFlashcards([]);
    setWeakResult("");
    setRevisionResult("");
    supabase.from("chapters").select("*").eq("subject_id", selectedSubjectId).order("chapter_number").then(({ data }) => {
      if (data) setChapters(data);
    });
  }, [selectedSubjectId]);

  const getChapterAndSubject = () => {
    const chapter = chapters.find(c => c.id === selectedChapterId);
    const subject = subjects.find(s => s.id === selectedSubjectId);
    return { chapter, subject };
  };

  const generateFlashcards = async () => {
    const { chapter, subject } = getChapterAndSubject();
    if (!chapter || !subject) return;
    setLoading(true);
    setFlashcards([]);
    setCurrentCard(0);
    setShowAnswer(false);
    try {
      const { data, error } = await supabase.functions.invoke("beast-mode", {
        body: { type: "rapid-flashcards", chapterName: chapter.name, subjectName: subject.name },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      // Parse JSON from response
      let cards: Flashcard[] = [];
      try {
        const content = data.content;
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) cards = JSON.parse(jsonMatch[0]);
      } catch { toast.error("Failed to parse flashcards"); }
      setFlashcards(cards);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate");
    } finally {
      setLoading(false);
    }
  };

  const generateWeakTopicDrill = async () => {
    const { subject } = getChapterAndSubject();
    if (!subject || !weakTopicInput.trim()) return;
    setLoading(true);
    setWeakResult("");
    try {
      const { data, error } = await supabase.functions.invoke("beast-mode", {
        body: {
          type: "weak-topic-drill",
          chapterName: "",
          subjectName: subject.name,
          weakTopics: weakTopicInput.split(",").map(t => t.trim()),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setWeakResult(data.content);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate");
    } finally {
      setLoading(false);
    }
  };

  const generateRevision = async () => {
    const { chapter, subject } = getChapterAndSubject();
    if (!chapter || !subject) return;
    setLoading(true);
    setRevisionResult("");
    try {
      const { data, error } = await supabase.functions.invoke("beast-mode", {
        body: { type: "one-shot-revision", chapterName: chapter.name, subjectName: subject.name },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setRevisionResult(data.content);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate");
    } finally {
      setLoading(false);
    }
  };

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Flame className="h-5 w-5 text-destructive" />
          <h1 className="text-lg font-bold">Beast Mode</h1>
          <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-medium">EXAM PREP</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Selection */}
        <Card className="border-0 shadow-md">
          <CardContent className="p-4 space-y-3">
            <Select value={selectedSubjectId} onValueChange={setSelectedSubjectId}>
              <SelectTrigger><SelectValue placeholder="Choose subject" /></SelectTrigger>
              <SelectContent>
                {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.icon} {s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            {selectedSubjectId && (
              <Select value={selectedChapterId} onValueChange={setSelectedChapterId}>
                <SelectTrigger><SelectValue placeholder="Choose chapter" /></SelectTrigger>
                <SelectContent>
                  {chapters.map(c => <SelectItem key={c.id} value={c.id}>Ch {c.chapter_number}: {c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {selectedSubjectId && (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="flashcards" className="flex-1 gap-1">
                <Zap className="h-3.5 w-3.5" /> Rapid Cards
              </TabsTrigger>
              <TabsTrigger value="weak-topics" className="flex-1 gap-1">
                <Target className="h-3.5 w-3.5" /> Weak Topics
              </TabsTrigger>
              <TabsTrigger value="revision" className="flex-1 gap-1">
                <BookCheck className="h-3.5 w-3.5" /> One-Shot
              </TabsTrigger>
            </TabsList>

            {/* Rapid Flashcards */}
            <TabsContent value="flashcards" className="space-y-4">
              {selectedChapterId && (
                <Button onClick={generateFlashcards} disabled={loading} className="w-full" size="lg">
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><Zap className="mr-2 h-4 w-4" />Generate 20 Rapid Cards</>}
                </Button>
              )}

              {flashcards.length > 0 && (
                <div className="space-y-4">
                  <div className="text-center text-xs text-muted-foreground">
                    {currentCard + 1} / {flashcards.length}
                  </div>

                  <Card
                    className="border-0 shadow-lg cursor-pointer min-h-[200px] flex items-center justify-center"
                    onClick={() => setShowAnswer(!showAnswer)}
                  >
                    <CardContent className="p-6 text-center">
                      {!showAnswer ? (
                        <>
                          <p className="text-xs text-muted-foreground mb-2">QUESTION</p>
                          <p className="text-lg font-semibold">{flashcards[currentCard]?.q}</p>
                          <p className="text-xs text-muted-foreground mt-4">Tap to reveal answer</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-primary mb-2">ANSWER</p>
                          <p className="text-lg">{flashcards[currentCard]?.a}</p>
                        </>
                      )}
                    </CardContent>
                  </Card>

                  <div className="flex items-center justify-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => { setCurrentCard(Math.max(0, currentCard - 1)); setShowAnswer(false); }}
                      disabled={currentCard === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => { setCurrentCard(0); setShowAnswer(false); }}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => { setCurrentCard(Math.min(flashcards.length - 1, currentCard + 1)); setShowAnswer(false); }}
                      disabled={currentCard === flashcards.length - 1}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Weak Topics */}
            <TabsContent value="weak-topics" className="space-y-4">
              <Card className="border-0 shadow-md">
                <CardContent className="p-4 space-y-3">
                  <p className="text-sm text-muted-foreground">Enter topics you're weak in (comma-separated)</p>
                  <textarea
                    value={weakTopicInput}
                    onChange={e => setWeakTopicInput(e.target.value)}
                    placeholder={`e.g. Trigonometry, Quadratic equations, Chemical reactions`}
                    rows={2}
                    className="w-full resize-none rounded-xl border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <Button onClick={generateWeakTopicDrill} disabled={loading || !weakTopicInput.trim()} className="w-full">
                    {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : <><Target className="mr-2 h-4 w-4" />Generate Targeted Drill</>}
                  </Button>
                </CardContent>
              </Card>

              {weakResult && (
                <Card className="border-0 shadow-md">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">🎯 Weak Topic Drill — {selectedSubject?.icon} {selectedSubject?.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none text-foreground">{renderMarkdown(weakResult)}</div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* One-Shot Revision */}
            <TabsContent value="revision" className="space-y-4">
              {selectedChapterId && (
                <Button onClick={generateRevision} disabled={loading} className="w-full" size="lg">
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><BookCheck className="mr-2 h-4 w-4" />Generate One-Shot Revision</>}
                </Button>
              )}

              {revisionResult && (
                <Card className="border-0 shadow-md border-l-4 border-l-destructive">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Flame className="h-4 w-4 text-destructive" />
                      Last-Minute Revision
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none text-foreground">{renderMarkdown(revisionResult)}</div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
};

export default BeastMode;
