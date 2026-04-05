import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Trash2, Upload, FileText, BookOpen, Layers, Users } from "lucide-react";
import { toast } from "sonner";

interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
}

interface Chapter {
  id: string;
  subject_id: string;
  name: string;
  chapter_number: number;
}

interface Note {
  id: string;
  chapter_id: string;
  title: string;
  content: string | null;
}

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  plan: string;
  created_at: string;
}

const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("");

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectIcon, setNewSubjectIcon] = useState("📚");
  const [newChapterName, setNewChapterName] = useState("");
  const [newChapterNumber, setNewChapterNumber] = useState("");
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfDescription, setPdfDescription] = useState("");
  const [pdfSubjectId, setPdfSubjectId] = useState<string>("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [textbooks, setTextbooks] = useState<{ id: string; title: string; description: string | null; file_path: string; subject_id: string | null; created_at: string }[]>([]);

  useEffect(() => {
    fetchSubjects();
    fetchProfiles();
    fetchTextbooks();
  }, []);

  useEffect(() => {
    if (selectedSubjectId) fetchChapters(selectedSubjectId);
  }, [selectedSubjectId]);

  const fetchSubjects = async () => {
    const { data } = await supabase.from("subjects").select("*").order("sort_order");
    if (data) setSubjects(data);
  };

  const fetchTextbooks = async () => {
    const { data } = await supabase.from("textbooks").select("*").order("created_at", { ascending: false });
    if (data) setTextbooks(data);
  };

  const deleteTextbook = async (id: string, filePath: string) => {
    if (!confirm("Delete this textbook?")) return;
    await supabase.storage.from("textbooks").remove([filePath]);
    const { error } = await supabase.from("textbooks").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Textbook deleted");
      fetchTextbooks();
    }
  };

  const fetchProfiles = async () => {
    const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (data) setProfiles(data);
  };

  const updatePlan = async (userId: string, plan: string) => {
    const { error } = await supabase.from("profiles").update({ plan }).eq("user_id", userId);
    if (error) toast.error("Failed to update plan");
    else {
      toast.success(`Plan updated to ${plan}`);
      fetchProfiles();
    }
  };

  const fetchChapters = async (subjectId: string) => {
    const { data } = await supabase
      .from("chapters")
      .select("*")
      .eq("subject_id", subjectId)
      .order("chapter_number");
    if (data) setChapters(data);
  };

  // --- Subject CRUD ---
  const addSubject = async () => {
    if (!newSubjectName.trim()) return;
    const { error } = await supabase.from("subjects").insert({
      name: newSubjectName.trim(),
      icon: newSubjectIcon || "📚",
      color: "bg-blue-500/10 text-blue-600",
      sort_order: subjects.length + 1,
    });
    if (error) {
      toast.error("Failed to add subject");
    } else {
      toast.success("Subject added!");
      setNewSubjectName("");
      setNewSubjectIcon("📚");
      fetchSubjects();
    }
  };

  const deleteSubject = async (id: string) => {
    if (!confirm("Delete this subject and all its chapters/notes?")) return;
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Subject deleted");
      fetchSubjects();
    }
  };

  // --- Chapter CRUD ---
  const addChapter = async () => {
    if (!newChapterName.trim() || !selectedSubjectId) return;
    const { error } = await supabase.from("chapters").insert({
      subject_id: selectedSubjectId,
      name: newChapterName.trim(),
      chapter_number: parseInt(newChapterNumber) || chapters.length + 1,
    });
    if (error) {
      toast.error("Failed to add chapter");
    } else {
      toast.success("Chapter added!");
      setNewChapterName("");
      setNewChapterNumber("");
      fetchChapters(selectedSubjectId);
    }
  };

  const deleteChapter = async (id: string) => {
    if (!confirm("Delete this chapter and all its notes?")) return;
    const { error } = await supabase.from("chapters").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Chapter deleted");
      fetchChapters(selectedSubjectId);
    }
  };

  // --- Note CRUD ---
  const addNote = async () => {
    if (!newNoteTitle.trim() || !selectedChapterId) return;
    const { error } = await supabase.from("notes").insert({
      chapter_id: selectedChapterId,
      title: newNoteTitle.trim(),
      content: newNoteContent || null,
    });
    if (error) {
      toast.error("Failed to add note");
    } else {
      toast.success("Note added!");
      setNewNoteTitle("");
      setNewNoteContent("");
    }
  };

  // --- PDF Upload ---
  const uploadPdf = async () => {
    if (!pdfFile || !pdfTitle.trim()) return;
    
    // Check file size (max 50MB)
    const maxSize = 600 * 1024 * 1024;
    if (pdfFile.size > maxSize) {
      toast.error("File too large! Max 50MB allowed.");
      return;
    }
    
    setUploading(true);

    const fileExt = pdfFile.name.split(".").pop();
    const filePath = `${Date.now()}-${pdfTitle.replace(/\s+/g, "-").toLowerCase()}.${fileExt}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("textbooks")
        .upload(filePath, pdfFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        toast.error(`Upload failed: ${uploadError.message}`);
        setUploading(false);
        return;
      }
    } catch (err: any) {
      console.error("Upload exception:", err);
      toast.error("Upload failed - file may be too large or network issue");
      setUploading(false);
      return;
    }

    const { error: insertError } = await supabase.from("textbooks").insert({
      title: pdfTitle.trim(),
      description: pdfDescription || null,
      file_path: filePath,
      subject_id: pdfSubjectId || null,
    });

    if (insertError) {
      toast.error("PDF uploaded but failed to save record");
    } else {
      toast.success("Textbook uploaded!");
      setPdfTitle("");
      setPdfDescription("");
      setPdfFile(null);
      setPdfSubjectId("");
      fetchTextbooks();
    }
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Admin Panel</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Tabs defaultValue="notes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="notes" className="text-xs sm:text-sm">
              <FileText className="mr-1.5 h-4 w-4" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="structure" className="text-xs sm:text-sm">
              <Layers className="mr-1.5 h-4 w-4" />
              Structure
            </TabsTrigger>
            <TabsTrigger value="pdfs" className="text-xs sm:text-sm">
              <Upload className="mr-1.5 h-4 w-4" />
              PDFs
            </TabsTrigger>
            <TabsTrigger value="users" className="text-xs sm:text-sm">
              <Users className="mr-1.5 h-4 w-4" />
              Users
            </TabsTrigger>
          </TabsList>

          {/* ---- NOTES TAB ---- */}
          <TabsContent value="notes" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add Note</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Select value={selectedSubjectId} onValueChange={(v) => { setSelectedSubjectId(v); setSelectedChapterId(""); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.icon} {s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedSubjectId && (
                  <Select value={selectedChapterId} onValueChange={setSelectedChapterId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select chapter" />
                    </SelectTrigger>
                    <SelectContent>
                      {chapters.map((c) => (
                        <SelectItem key={c.id} value={c.id}>Ch {c.chapter_number}: {c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {selectedChapterId && (
                  <>
                    <Input
                      placeholder="Note title"
                      value={newNoteTitle}
                      onChange={(e) => setNewNoteTitle(e.target.value)}
                    />
                    <Textarea
                      placeholder="Note content (supports markdown: # Heading, ## Subheading, **bold**, - bullet)"
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      rows={10}
                    />
                    <Button onClick={addNote} disabled={!newNoteTitle.trim()}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Note
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---- STRUCTURE TAB ---- */}
          <TabsContent value="structure" className="space-y-4">
            {/* Add Subject */}
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add Subject</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Emoji icon"
                    value={newSubjectIcon}
                    onChange={(e) => setNewSubjectIcon(e.target.value)}
                    className="w-16 text-center"
                  />
                  <Input
                    placeholder="Subject name"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    className="flex-1"
                  />
                </div>
                <Button onClick={addSubject} disabled={!newSubjectName.trim()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Subject
                </Button>
              </CardContent>
            </Card>

            {/* Subject list with delete */}
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Existing Subjects</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {subjects.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                    <span className="text-sm">{s.icon} {s.name}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteSubject(s.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Add Chapter */}
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add Chapter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Select value={selectedSubjectId} onValueChange={(v) => { setSelectedSubjectId(v); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.icon} {s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedSubjectId && (
                  <>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="#"
                        value={newChapterNumber}
                        onChange={(e) => setNewChapterNumber(e.target.value)}
                        className="w-16"
                      />
                      <Input
                        placeholder="Chapter name"
                        value={newChapterName}
                        onChange={(e) => setNewChapterName(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                    <Button onClick={addChapter} disabled={!newChapterName.trim()}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Chapter
                    </Button>

                    {/* Existing chapters */}
                    <div className="space-y-1 pt-2">
                      <p className="text-xs text-muted-foreground font-medium">Existing chapters:</p>
                      {chapters.map((c) => (
                        <div key={c.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                          <span className="text-sm">Ch {c.chapter_number}: {c.name}</span>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteChapter(c.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---- PDFs TAB ---- */}
          <TabsContent value="pdfs" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Upload Textbook PDF</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  placeholder="Textbook title (e.g. RD Sharma Class 10)"
                  value={pdfTitle}
                  onChange={(e) => setPdfTitle(e.target.value)}
                />
                <Input
                  placeholder="Description (optional)"
                  value={pdfDescription}
                  onChange={(e) => setPdfDescription(e.target.value)}
                />
                <Select value={pdfSubjectId} onValueChange={setPdfSubjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Link to subject (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.icon} {s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div>
                  <label className="block text-sm font-medium mb-1.5">PDF File</label>
                  <Input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  />
                </div>
                <Button onClick={uploadPdf} disabled={uploading || !pdfFile || !pdfTitle.trim()}>
                  <Upload className="mr-2 h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload PDF"}
                </Button>
              </CardContent>
            </Card>

            {/* Uploaded Books List */}
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Uploaded Textbooks ({textbooks.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {textbooks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No textbooks uploaded yet</p>
                ) : (
                  textbooks.map((tb) => (
                    <div key={tb.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{tb.title}</p>
                        {tb.description && (
                          <p className="text-xs text-muted-foreground truncate">{tb.description}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {subjects.find(s => s.id === tb.subject_id)?.name || "No subject"} • {new Date(tb.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive shrink-0" onClick={() => deleteTextbook(tb.id, tb.file_path)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---- USERS TAB ---- */}
          <TabsContent value="users" className="space-y-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Manage User Plans</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {profiles.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No users yet</p>
                ) : (
                  <div className="space-y-2">
                    {profiles.map((p) => (
                      <div key={p.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{p.full_name || "No name"}</p>
                          <p className="text-xs text-muted-foreground">
                            Plan: <span className={p.plan === "free" ? "text-muted-foreground" : "text-primary font-semibold"}>{p.plan}</span>
                          </p>
                        </div>
                        <Select
                          value={p.plan}
                          onValueChange={(v) => updatePlan(p.user_id, v)}
                        >
                          <SelectTrigger className="w-28">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="free">Free</SelectItem>
                            <SelectItem value="base">Base</SelectItem>
                            <SelectItem value="ai">AI Plan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminPanel;
