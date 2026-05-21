import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Roadmap from "@/lib/models/Roadmap";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      goalSelection,
      currentSkillLevel,
      dailyTime,
      educationBackground,
      targetType,
      preferredLearningStyle,
      targetDeadline,
      interests,
      aiProvider,
      aiModel,
      aiApiKey,
      aiEndpoint
    } = await req.json();

    const provider = aiProvider || "openrouter";
    let model = aiModel || "meta-llama/llama-3.3-70b-instruct:free";
    if (model === "meta-llama/llama-3.1-8b-instruct:free") {
      model = "meta-llama/llama-3.3-70b-instruct:free";
    }
    const apiKey = aiApiKey || (provider === "groq" ? process.env.GROQ_API_KEY : provider === "tavily" ? process.env.TAVILY_API_KEY : process.env.OPENROUTER_API_KEY);

    if (provider === "custom_provider") {
      if (!aiEndpoint) return NextResponse.json({ error: "Custom Endpoint URL is required." }, { status: 400 });
      if (!model) return NextResponse.json({ error: "Custom Model Name is required." }, { status: 400 });
      if (!aiApiKey) return NextResponse.json({ error: "Custom API Key is required." }, { status: 400 });
    } else {
      if (!apiKey) {
        return NextResponse.json({ error: `API key for provider '${provider}' is missing. Please configure it in Settings.` }, { status: 400 });
      }
    }

    const prompt = `You are an expert technical career coach and curriculum designer. 
I want you to generate a highly detailed, Job-Ready Cohort style roadmap based on the following profile:
1. Target Goal/Role: ${goalSelection}
2. Current Skill Level: ${currentSkillLevel}
3. Daily Time Availability: ${dailyTime}
4. Education/Background: ${educationBackground}
5. Target Outcome: ${targetType}
6. Learning Style: ${preferredLearningStyle}
7. Target Deadline: ${targetDeadline}
8. Interests/Focus Areas: ${interests}

Structure the roadmap as a series of "Episodes" or "Modules" (e.g., "Episode 1: Code - Fundamentals", "Episode 2: Stage - Advanced Concepts", "DSA & Problem Solving", "Aptitude and Reasoning", etc.). Adapt the exact episode themes to perfectly fit the user's Target Goal, but maintain a premium, highly granular, step-by-step modular progression.

Output the response ONLY as a raw JSON object matching this schema exactly:
{
  "title": "Inspiring Roadmap Title",
  "description": "A compelling overview of the journey.",
  "level": "${currentSkillLevel}",
  "skills": ["Skill 1", "Skill 2", "Skill 3"],
  "milestones": [
    {
      "id": "ep1",
      "title": "Episode 1: Title here",
      "description": "What this episode covers.",
      "resources": [
        { "title": "Resource Name", "url": "https://example.com", "type": "Article" }
      ],
      "dailySchedule": [
        { "day": 1, "task": "Specific task", "hours": 2 }
      ]
    }
  ]
}
RULES:
1. "type" in resources MUST be one of: "Video", "Article", "Course", "Documentation", "Tool".
2. Generate at least 5 to 7 milestones (Episodes/Modules).
3. Under each milestone, provide a "dailySchedule" with 3 to 7 logical steps/days, adapting the "hours" based on the user's "${dailyTime}" availability.
4. Ensure the pacing fits the "${targetDeadline}" deadline.
5. Return ONLY the JSON object, with no markdown formatting around it.`;

    let aiText = "";
    if (provider === "groq") {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" }
        })
      });
      if (!response.ok) throw new Error(`Groq API Error: ${response.statusText}`);
      const aiData = await response.json();
      aiText = aiData.choices[0].message.content.trim();
    } else if (provider === "tavily") {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: apiKey, query: prompt, include_answer: "advanced" })
      });
      if (!response.ok) throw new Error(`Tavily API Error: ${response.statusText}`);
      const data = await response.json();
      aiText = data.answer?.trim() || "";
    } else if (provider === "custom_provider") {
      const baseUrl = aiEndpoint.replace(/\/$/, "");
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${aiApiKey}` },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" }
        })
      });
      if (!response.ok) throw new Error(`Custom API Error: ${response.statusText}`);
      const aiData = await response.json();
      aiText = aiData.choices[0].message.content.trim();
    } else {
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
          response_format: { type: "json_object" }
        })
      });
      if (!response.ok) throw new Error(`OpenRouter API Error: ${response.statusText}`);
      const aiData = await response.json();
      aiText = aiData.choices[0].message.content.trim();
    }
    
    let parsedData;
    try {
        parsedData = JSON.parse(aiText);
    } catch (e) {
        console.error("Failed to parse output:", aiText);
        return NextResponse.json({ error: "AI generated invalid data format." }, { status: 500 });
    }

    const validTypes = ["Video", "Article", "Course", "Documentation", "Tool"];
    if (parsedData.milestones) {
      parsedData.milestones = parsedData.milestones.map((m: any) => ({
        ...m,
        id: m.id || Math.random().toString(36).substring(7),
        resources: (m.resources || []).map((r: any) => ({
          ...r,
          type: validTypes.includes(r.type) ? r.type : "Article"
        }))
      }));
    }

    await connectDB();

    const newRoadmap = new Roadmap({
      userId: session.userId,
      title: parsedData.title,
      description: parsedData.description,
      level: parsedData.level || currentSkillLevel,
      skills: parsedData.skills || [],
      milestones: parsedData.milestones || []
    });

    await newRoadmap.save();
    return NextResponse.json({ success: true, roadmap: newRoadmap });
  } catch (error) {
    console.error("Roadmap generation error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
