"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getResumeData } from "@/langchain-actions/TextExtracter";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { createPdfFromText } from "@/langchain-actions/PdfCreator";
import ResumeItem from "../resumes/ResumeItem";
import Link from "next/link";
import { saveResume } from "../editor/actions";

type FormValues = {
  resume: File | null;
};

export default function Page() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [text, setText] = useState<any>({});
  const [updatedResumeID, setUpdatedResumeID] = useState<any>("");
  const form = useForm<FormValues>({
    defaultValues: {
      resume: null,
    },
  });

  const onSubmit = async (data: FormValues) => {
    if (!data.resume) return;
    const formData = new FormData();
    formData.append("resume", data.resume);
    const response = await getResumeData(formData);
    const resume = await createPdfFromText(response);
    setText(resume);
    const updatedResume = await saveResume(resume);
    setUpdatedResumeID(updatedResume.id);
  };

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left: Form */}
        <div className="rounded-lg border p-6 shadow-sm">
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                control={form.control}
                name="resume"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Old Resume (PDF)</FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input
                          type="file"
                          accept="application/pdf"
                          ref={fileRef}
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            field.onChange(file);
                          }}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          field.onChange(null);
                          if (fileRef.current) {
                            fileRef.current.value = "";
                          }
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full">
                Extract Resume
              </Button>
            </form>
          </Form>
        </div>

        {/* Right: Extracted Text */}
        <div className="rounded-lg border p-6 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Extracted Resume Text
          </h2>

          <div className="h-[420px] overflow-y-auto whitespace-pre-wrap rounded-md bg-muted p-4 text-sm">
            {text && <ResumeItem resume={text} />}
          </div>
        </div>
      </div>
      <footer className="w-full px-3 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* <Button
              variant="secondary"
              onClick={
                previousStep ? () => setCurrentStep(previousStep) : undefined
              }
              disabled={!previousStep}
            >
              Previous step
            </Button>
            <Button
              onClick={nextStep ? () => setCurrentStep(nextStep) : undefined}
              disabled={!nextStep}
            >
              Next step
            </Button> */}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" asChild>
              <Link href="#">Close</Link>
            </Button>
            {updatedResumeID && (
              <Button variant="premium" asChild>
                <Link href={`/editor?resumeId=${updatedResumeID}`}>
                  Continue Editing
                </Link>
              </Button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
