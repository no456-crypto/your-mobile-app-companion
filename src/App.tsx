import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import SubjectChapters from "./pages/SubjectChapters";
import ChapterNotes from "./pages/ChapterNotes";
import Textbooks from "./pages/Textbooks";
import TextbookViewer from "./pages/TextbookViewer";
import AdminPanel from "./pages/AdminPanel";
import AITools from "./pages/AITools";
import AISolver from "./pages/AISolver";
import BeastMode from "./pages/BeastMode";
import Payment from "./pages/Payment";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/subject/:subjectId" element={
              <ProtectedRoute>
                <SubjectChapters />
              </ProtectedRoute>
            } />
            <Route path="/chapter/:chapterId" element={
              <ProtectedRoute>
                <ChapterNotes />
              </ProtectedRoute>
            } />
            <Route path="/textbooks" element={
              <ProtectedRoute>
                <Textbooks />
              </ProtectedRoute>
            } />
            <Route path="/textbook/:textbookId" element={
              <ProtectedRoute>
                <TextbookViewer />
              </ProtectedRoute>
            } />
            <Route path="/ai-tools" element={
              <ProtectedRoute>
                <AITools />
              </ProtectedRoute>
            } />
            <Route path="/ai-solver" element={
              <ProtectedRoute>
                <AISolver />
              </ProtectedRoute>
            } />
            <Route path="/beast-mode" element={
              <ProtectedRoute>
                <BeastMode />
              </ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminPanel />
              </ProtectedRoute>
            } />
            <Route path="/payment" element={
              <ProtectedRoute>
                <Payment />
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
