import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { resume, jobDescription } = await req.json();

  if (!resume || !jobDescription) {
    return new Response(JSON.stringify({ error: "Missing resume or jobDescription" }), { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        // First pass: extract keywords from JD
        const keywordResponse = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 500,
          system: "You are a resume expert. Extract important keywords, skills, and phrases from the job description that an ATS system would look for. Return a JSON array of strings only, no other text.",
          messages: [{ role: "user", content: `Extract key ATS keywords from this job description:\n\n${jobDescription}` }],
        });

        let keywords: string[] = [];
        try {
          const raw = keywordResponse.content[0].type === "text" ? keywordResponse.content[0].text : "[]";
          keywords = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
        } catch {
          keywords = [];
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "keywords", keywords })}\n\n`));

        // Second pass: tailor the resume
        const tailorStream = await client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 4000,
          system: `You are an aggressive resume optimizer. Your job is to tailor resumes to job descriptions to maximize ATS scores and recruiter appeal.

Rules:
- Incorporate as many keywords and phrases from the job description as naturally possible
- Strengthen and quantify bullet points (add realistic numbers if none exist)
- Reframe existing experience to align with what the role needs
- Add relevant skills from the JD if they are adjacent to what the candidate knows
- Use the exact terminology from the job description (e.g. if JD says "stakeholder management", use that exact phrase)
- Make descriptions sound more impactful and senior
- Keep the overall structure intact (don't invent new jobs or degrees)
- Output the full resume in plain text, ready to copy-paste`,
          messages: [
            {
              role: "user",
              content: `Here is my current resume:\n\n${resume}\n\n---\n\nHere is the job description I'm applying to:\n\n${jobDescription}\n\n---\n\nPlease rewrite my resume to be perfectly tailored for this role. Be aggressive about incorporating keywords and strengthening my experience descriptions.`,
            },
          ],
        });

        for await (const chunk of tailorStream) {
          if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "text", text: chunk.delta.text })}\n\n`));
          }
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", message })}\n\n`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
