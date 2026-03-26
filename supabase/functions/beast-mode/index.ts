import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { type, chapterName, subjectName, weakTopics } = await req.json();

    let systemPrompt = "";
    let userPrompt = "";

    switch (type) {
      case "rapid-flashcards":
        systemPrompt = "You are an expert CBSE Class 10 teacher in beast exam-prep mode. Generate exactly 20 rapid-fire flashcards. Each must be SHORT — max 1 line question, max 2 line answer. Focus on facts, formulas, definitions that are most likely to appear in exams. Format as JSON array: [{\"q\": \"...\", \"a\": \"...\"}]";
        userPrompt = `Generate 20 rapid-fire flashcards for "${chapterName}" from ${subjectName}. Focus on most-asked exam questions. Return ONLY valid JSON array.`;
        break;
      case "weak-topic-drill":
        systemPrompt = "You are an expert CBSE Class 10 teacher. The student has weak areas. Generate targeted practice: 5 conceptual explanations (brief) + 10 practice questions with answers focused ONLY on the weak topics. Use markdown formatting.";
        userPrompt = `The student is weak in these topics from ${subjectName}: ${weakTopics?.join(", ") || chapterName}. Generate targeted drill material with explanations and practice questions.`;
        break;
      case "one-shot-revision":
        systemPrompt = "You are an expert CBSE Class 10 teacher. Create an ultra-concise one-shot revision sheet. Include: ## Key Formulas (if applicable), ## Must-Remember Points (bullet points, max 15), ## Common Mistakes to Avoid, ## Last-Minute Tips. Keep it SHORT and scannable — this is for reading 10 minutes before the exam.";
        userPrompt = `Create a one-shot revision sheet for "${chapterName}" from ${subjectName}. Make it exam-ready and ultra-concise.`;
        break;
      default:
        throw new Error("Invalid type. Use: rapid-flashcards, weak-topic-drill, one-shot-revision");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "No response generated.";

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("beast-mode error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
