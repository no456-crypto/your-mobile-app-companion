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

    const { type, chapterName, subjectName, noteContent } = await req.json();

    let systemPrompt = "";
    let userPrompt = "";

    switch (type) {
      case "flashcards":
        systemPrompt = "You are an expert CBSE Class 10 teacher. Generate exactly 10 flashcards for the given chapter. Each flashcard should have a clear question and concise answer. Format as numbered list: Q1: ... A1: ... etc.";
        userPrompt = `Generate 10 flashcards for the chapter "${chapterName}" from ${subjectName} (CBSE Class 10).${noteContent ? `\n\nReference notes:\n${noteContent}` : ""}`;
        break;
      case "summary":
        systemPrompt = "You are an expert CBSE Class 10 teacher. Summarize the chapter using clean markdown formatting. Use ## for section headings, **bold** for key terms, bullet points for concepts, and separate sections clearly. Include: Key Concepts, Important Formulas (if any), Definitions, and Key Takeaways.";
        userPrompt = `Summarize the chapter "${chapterName}" from ${subjectName} (CBSE Class 10) covering all important concepts, formulas, and definitions. Use clean structured markdown.${noteContent ? `\n\nReference notes:\n${noteContent}` : ""}`;
        break;
      case "important-questions":
        systemPrompt = "You are an expert CBSE Class 10 teacher. Generate 15 important exam questions (mix of 1-mark, 3-mark, and 5-mark). For EACH question, include a **Keywords** line listing 2-4 key terms/concepts tested. Format: Q1 (marks): question\\n**Keywords:** term1, term2\\nAnswer: ...";
        userPrompt = `Generate 15 important exam questions with keywords for "${chapterName}" from ${subjectName} (CBSE Class 10). For each question, list the keywords/concepts it tests. Mix short answer, long answer, and MCQ types.${noteContent ? `\n\nReference notes:\n${noteContent}` : ""}`;
        break;
      default:
        throw new Error("Invalid type. Use: flashcards, summary, important-questions");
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
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please contact admin." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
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
    console.error("ai-tools error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
