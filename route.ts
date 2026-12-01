import { NextResponse } from "next/server";
export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({error:"Gemini API key not configured. Add GEMINI_API_KEY to .env.local (never share it in chat)."}, {status:400});
  const body = await req.json();
  const task = body.task;
  const prompt = String(body.prompt || "").slice(0,4000);
  const instructions = task === "research"
    ? `Suggest 6 YouTube topic ideas for the civil engineering/learning channel AnkitBuildLearn. Base suggestions on this focus: ${prompt}. Return ONLY valid JSON: {"topics":[{"title":"...","angle":"...","format":"Short or Long video"}]}. Avoid claims about current trends unless researched with sources; these are creative suggestions, not verified trend data.`
    : `Create an original YouTube video script outline in Hindi/Hinglish for AnkitBuildLearn on: ${prompt}. Include hook, intro, main sections, example, CTA, and suggested visuals.`;
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(key), {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({contents:[{parts:[{text:instructions}]}]})
  });
  const data = await response.json();
  if (!response.ok) return NextResponse.json({error:data?.error?.message || "Gemini request failed"}, {status:502});
  const text = data?.candidates?.[0]?.content?.parts?.map((p:{text?:string})=>p.text||"").join("") || "";
  if (task === "research") {
    try { const parsed = JSON.parse(text.replace(/^```json\s*/,"").replace(/```\s*$/,"")); return NextResponse.json(parsed); }
    catch { return NextResponse.json({error:"AI returned an unexpected format. Try again."},{status:502}); }
  }
  return NextResponse.json({script:text});
}
