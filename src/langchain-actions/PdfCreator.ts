"use server";
import { ResumeSchema } from "@/lib/validation";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export async function createPdfFromText(text: string) {
  const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0,
    maxRetries: 2,
  });

  const structured_model = model.withStructuredOutput(ResumeSchema);

  const prompt = `Extract resume information from the following text and return structured data and return all date formates in :
- All dates MUST be in ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ
- Example: 2020-07-02T00:00:00.000Z
- If only "July 2020" is provided, use: 2020-07-01T00:00:00.000Z
- If only "2020" is provided, use: 2020-01-01T00:00:00.000Z
- For current/ongoing positions with no end date, set endDate to null (not "Present", not empty string)
- Always use midnight (00:00:00.000Z) for the time component

CRITICAL: For ongoing positions or missing dates:
- DO NOT use the string "null"
- DO NOT use empty strings ""
- DO NOT use "Present" or "Current"
- USE JSON null value (no quotes)
- Example: { "endDate": null } NOT { "endDate": "null" }

  :\n\n${text}`;

  const response = await structured_model.invoke([
    {
      role: "system",
      content:
        "You are a helpful assistant that extract data for professional resumes.",
    },
    {
      role: "user",
      content: prompt,
    },
  ]);

  return response;
}
