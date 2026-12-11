import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { farmData, sensorData, weatherData, context } = await req.json();
    const AI_API_KEY = Deno.env.get("AI_API_KEY");
    
    if (!AI_API_KEY) {
      throw new Error("AI_API_KEY is not configured");
    }

    const prompt = `You are an expert agricultural advisor AI. Analyze the following farm data and provide actionable recommendations.

Farm Information:
${JSON.stringify(farmData, null, 2)}

Sensor Readings:
${JSON.stringify(sensorData, null, 2)}

Weather Conditions:
${JSON.stringify(weatherData, null, 2)}

Context: ${context || "General farm optimization"}

Provide 3-5 specific, actionable recommendations in EXACTLY the following JSON format. 
IMPORTANT: Return ONLY the raw JSON. Do not include markdown code blocks, explanations, or any other text.

{
  "recommendations": [
    {
      "title": "<short title>",
      "description": "<detailed description>",
      "priority": "<high|medium|low>",
      "category": "<irrigation|pest_control|fertilization|harvest|general>",
      "timing": "<when to implement>"
    }
  ],
  "summary": "<brief overall assessment>"
}

Focus on practical advice that can be implemented immediately.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${AI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Gemini API error:", errorData);
      throw new Error(`Gemini API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      throw new Error("Empty response from AI");
    }

    // Advanced JSON parsing (remove markdown blocks if present)
    const jsonString = content.replace(/```json/g, "").replace(/```/g, "").trim();
    const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      console.error("AI returned non-JSON content:", content);
      throw new Error("Failed to parse AI response as JSON");
    }

    const recommendations = JSON.parse(jsonMatch[0]);

    return new Response(JSON.stringify(recommendations), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("ai-recommendations error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
