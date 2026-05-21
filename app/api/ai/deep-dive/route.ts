import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { type, context, parentTopic, aiProvider, aiModel, aiApiKey, aiEndpoint } = await req.json();

    const provider = aiProvider || "openrouter";
    let model = aiModel || "meta-llama/llama-3.3-70b-instruct:free";
    if (model === "meta-llama/llama-3.1-8b-instruct:free") {
      model = "meta-llama/llama-3.3-70b-instruct:free";
    }
    const apiKey = aiApiKey || (provider === "groq" ? process.env.GROQ_API_KEY : provider === "tavily" ? process.env.TAVILY_API_KEY : process.env.OPENROUTER_API_KEY);

    if (provider === "custom_provider") {
      if (!aiEndpoint) {
        return NextResponse.json({ error: "Custom Endpoint URL is required for the Custom API Provider." }, { status: 400 });
      }
      if (!model) {
        return NextResponse.json({ error: "Custom Model Name is required for the Custom API Provider." }, { status: 400 });
      }
      if (!aiApiKey) {
        return NextResponse.json({ error: "Custom API Key is required for the Custom API Provider." }, { status: 400 });
      }
    } else {
      if (!apiKey) {
        return NextResponse.json({ error: `API key for provider '${provider}' is missing.` }, { status: 400 });
      }
    }

    let prompt = "";
    if (type === "day-topics") {
      prompt = `You are an expert tutor. For a roadmap about "${context.targetRole}" focusing on "${context.focusArea}", 
      generate a list of 5 key topics to learn on Day ${context.day}. 
      Each topic should be concise and actionable.
      Output ONLY as a raw JSON array of strings: ["Topic 1", "Topic 2", ...]`;
    } else if (type === "sub-topics") {
      prompt = `You are an expert tutor. For the topic "${parentTopic}" in the context of "${context.targetRole}", 
      generate 4-5 detailed sub-topics or specific sub-concepts to master.
      Each sub-topic should be a short phrase.
      Output ONLY as a raw JSON array of strings: ["Sub-topic 1", "Sub-topic 2", ...]`;
    }

    let aiText = "";
    if (provider === "groq") {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.5,
          response_format: { type: "json_object" }
        })
      });
      if (!response.ok) throw new Error("Groq API failed");
      const data = await response.json();
      aiText = data.choices[0].message.content.trim();
    } else if (provider === "tavily") {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          api_key: apiKey,
          query: prompt,
          include_answer: "advanced"
        })
      });
      if (!response.ok) throw new Error("Tavily API failed");
      const data = await response.json();
      aiText = data.answer?.trim() || "";
    } else if (provider === "custom_provider") {
      const baseUrl = aiEndpoint.replace(/\/$/, "");
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${aiApiKey}`
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.5,
          response_format: { type: "json_object" }
        })
      });
      if (!response.ok) throw new Error("Custom Provider API failed");
      const data = await response.json();
      aiText = data.choices[0].message.content.trim();
    } else {
      // OpenRouter (default)
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://colloabuilder.online",
          "X-Title": "Colloabuilder"
      },
      body: JSON.stringify({
        model: model || "meta-llama/llama-3.3-70b-instruct:free",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        response_format: { type: "json_object" }
      })
    });
      if (!response.ok) throw new Error("OpenRouter API failed");
      const data = await response.json();
      aiText = data.choices[0].message.content.trim();
    }
    
    // AI might wrap in { "topics": [...] } or just the array. We forced json_object, so it's an object.
    const parsed = JSON.parse(aiText);
    const results = parsed.topics || parsed.results || Object.values(parsed)[0];

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error("Deep Dive Error:", error);
    return NextResponse.json({ error: "Failed to generate deep dive." }, { status: 500 });
  }
}
