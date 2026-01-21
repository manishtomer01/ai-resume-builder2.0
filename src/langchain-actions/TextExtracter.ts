"use server";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
export async function getResumeData(formData: FormData) {
  const file = formData.get("resume") as File | null;
  if (!file) {
    throw new Error("No file provided");
  }
  if (file.type !== "application/pdf") {
    throw new Error("Only PDF files allowed");
  }
  const buffer = await file.arrayBuffer();
  const loader = new PDFLoader(
    new File([buffer], file.name, { type: "application/pdf" }),
  );
  const docs = await loader.load();
  return docs.map((d) => d.pageContent).join("\n");
}
