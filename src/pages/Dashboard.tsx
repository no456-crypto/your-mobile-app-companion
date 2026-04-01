import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Brain, LogOut, Sparkles, FileText, Star, Settings, MessageCircle, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdminCheck();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<{ full_name: string; plan: string } | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const [profileRes, subjectsRes] = await Promise.all([
        supabase.from("profiles").select("full_name, plan").eq("user_id", user.id).single(),
        supabase.from("subjects").select("*").order("sort_order"),
      ]);
      if (profileRes.data) setProfile(profileRes.data);
      if (subjectsRes.data) setSubjects(subjectsRes.data);
    };
    fetchData();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">Azure 43</span>
          </div>
          <div className="flex items-center gap-1">
            {isAdmin && (
              <Button variant="ghost" size="icon" onClick={() => navigate("/admin")}>
                <Settings className="h-4 w-4" />
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-8">
        {/* Greeting */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Hey, {displayName} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Ready to study? Pick a subject below.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          <Card className="cursor-pointer border-0 shadow-md hover:shadow-lg transition-shadow" onClick={() => navigate("/ai-tools")}>
            <CardContent className="flex flex-col items-center justify-center p-4 text-center">
              <Brain className="h-6 w-6 text-primary mb-2" />
              <span className="text-xs font-medium">AI Tools</span>
            </CardContent>
          </Card>
          <Card className="cursor-pointer border-0 shadow-md hover:shadow-lg transition-shadow" onClick={() => navigate("/ai-solver")}>
            <CardContent className="flex flex-col items-center justify-center p-4 text-center">
              <MessageCircle className="h-6 w-6 text-primary mb-2" />
              <span className="text-xs font-medium">AI Solver</span>
            </CardContent>
          </Card>
          <Card className="cursor-pointer border-0 shadow-md hover:shadow-lg transition-shadow bg-destructive/5" onClick={() => navigate("/beast-mode")}>
            <CardContent className="flex flex-col items-center justify-center p-4 text-center">
              <Flame className="h-6 w-6 text-destructive mb-2" />
              <span className="text-xs font-medium text-destructive">Beast Mode</span>
            </CardContent>
          </Card>
          <Card className="cursor-pointer border-0 shadow-md hover:shadow-lg transition-shadow" onClick={() => navigate("/textbooks")}>
            <CardContent className="flex flex-col items-center justify-center p-4 text-center">
              <FileText className="h-6 w-6 text-primary mb-2" />
              <span className="text-xs font-medium">Textbooks</span>
            </CardContent>
          </Card>
          <Card className="cursor-pointer border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="flex flex-col items-center justify-center p-4 text-center">
              <Star className="h-6 w-6 text-primary mb-2" />
              <span className="text-xs font-medium">Bookmarks</span>
            </CardContent>
          </Card>
        </div>

        {/* Subjects */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Subjects</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {subjects.map((subject) => (
              <Card
                key={subject.id}
                className="cursor-pointer border-0 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
                onClick={() => navigate(`/subject/${subject.id}`)}
              >
                <CardContent className="p-4">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-lg ${subject.color}`}>
                    {subject.icon}
                  </div>
                  <h3 className="mt-3 font-semibold text-sm">{subject.name}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Plan Badge */}
        {profile?.plan === "free" && (
          <Card className="border-0 bg-gradient-to-r from-primary/10 to-accent/10 shadow-md">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Upgrade to AI Plan</p>
                  <p className="text-xs text-muted-foreground">Get flashcards, summaries & more — ₹60/2 months</p>
                </div>
              </div>
              <Button size="sm" onClick={() => navigate("/payment")}>Upgrade</Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
