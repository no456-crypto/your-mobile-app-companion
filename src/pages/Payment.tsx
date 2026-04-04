import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Check, Copy, Sparkles, BookOpen } from "lucide-react";
import { toast } from "sonner";

const PHONE_NUMBER = "7988310583";
const WHATSAPP_LINK = `https://wa.me/91${PHONE_NUMBER}`;

const plans = [
  {
    id: "base",
    name: "Base Plan",
    price: "₹50",
    duration: "2 months",
    features: ["All subject notes", "Chapter-wise content", "Textbook PDFs"],
    accent: false,
  },
  {
    id: "ai",
    name: "AI Plan",
    price: "₹60",
    duration: "2 months",
    features: ["Everything in Base", "AI Flashcards", "Notes Summarizer", "Important Questions"],
    accent: true,
  },
];

const Payment = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyPhone = () => {
    navigator.clipboard.writeText(PHONE_NUMBER);
    setCopied(true);
    toast.success("Phone number copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedPlanData = plans.find((p) => p.id === selectedPlan);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Upgrade Plan</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Plan Cards */}
        {!selectedPlan && (
          <>
            <p className="text-sm text-muted-foreground">Choose a plan to unlock full access:</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {plans.map((plan) => (
                <Card
                  key={plan.id}
                  className={`cursor-pointer border-2 transition-all hover:shadow-lg ${
                    plan.accent
                      ? "border-primary shadow-md"
                      : "border-transparent shadow-sm"
                  }`}
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold">{plan.name}</h3>
                      {plan.accent && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="mb-4">
                      <span className="text-2xl font-bold">{plan.price}</span>
                      <span className="text-sm text-muted-foreground"> / {plan.duration}</span>
                    </div>
                    <ul className="space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-accent" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Payment Instructions */}
        {selectedPlan && selectedPlanData && (
          <div className="space-y-4">
            <Button variant="ghost" size="sm" onClick={() => setSelectedPlan(null)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to plans
            </Button>

            <Card className="border-0 shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Pay {selectedPlanData.price} for {selectedPlanData.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-muted p-4 text-center space-y-3">
                  <p className="text-sm text-muted-foreground">Send payment to this number:</p>
                  <div className="flex items-center justify-center gap-2">
                    <code className="rounded-lg bg-card px-4 py-2 text-lg font-bold tracking-wide">
                      {PHONE_NUMBER}
                    </code>
                    <Button variant="outline" size="icon" onClick={copyPhone}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Amount: <strong>{selectedPlanData.price}</strong>
                  </p>
                </div>

                <div className="rounded-xl border border-dashed p-4 space-y-2">
                  <p className="text-sm font-semibold">After payment:</p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Take a screenshot of your payment</li>
                    <li>
                      WhatsApp it to{" "}
                      <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline">
                        {PHONE_NUMBER}
                      </a>{" "}
                      with your <strong className="text-foreground">email ID</strong> and <strong className="text-foreground">password</strong> you want for your account
                    </li>
                    <li>We'll create/activate your account within a few hours ✅</li>
                  </ol>
                </div>

                <div className="rounded-xl bg-primary/5 p-4 flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Your plan will be activated manually after we verify your payment.
                    You'll get access to all {selectedPlanData.name} features for {selectedPlanData.duration}.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default Payment;
