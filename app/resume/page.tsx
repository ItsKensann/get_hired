"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Wand2, Copy, Download, Loader2, CheckCheck, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function ResumePage() {
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [tailoredResume, setTailoredResume] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [addedKeywords, setAddedKeywords] = useState<string[]>([]);

  async function handleTailor() {
    if (!resume.trim() || !jobDescription.trim()) {
      toast.error("Please provide both your resume and the job description.");
      return;
    }

    setIsLoading(true);
    setTailoredResume("");
    setAddedKeywords([]);

    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to tailor resume");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response stream");

      let fullText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "text") {
                fullText += data.text;
                setTailoredResume(fullText);
              } else if (data.type === "keywords") {
                setAddedKeywords(data.keywords);
              }
            } catch {
              // non-JSON lines, skip
            }
          }
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(tailoredResume);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    const blob = new Blob([tailoredResume], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "resume-tailored.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Resume Tailor</h1>
        <p className="text-muted-foreground mt-2">
          Paste your resume and a job description. AI will rewrite your resume to match — adding keywords, sharpening descriptions, and fitting the role.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your Resume</CardTitle>
              <CardDescription>Paste your current resume in plain text or markdown</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Paste your resume here..."
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                className="min-h-64 font-mono text-sm resize-none"
              />
              <p className="text-xs text-muted-foreground mt-2">
                {resume.length > 0 ? `${resume.split(/\s+/).filter(Boolean).length} words` : "No content yet"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Job Description</CardTitle>
              <CardDescription>Paste the full job posting — the more detail, the better the match</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="min-h-48 text-sm resize-none"
              />
            </CardContent>
          </Card>

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 flex gap-2">
            <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              The AI will optimize your resume aggressively — including adding relevant keywords and strengthening descriptions. Review the output before submitting.
            </p>
          </div>

          <Button
            onClick={handleTailor}
            disabled={isLoading || !resume.trim() || !jobDescription.trim()}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Tailoring your resume...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" />
                Tailor Resume
              </>
            )}
          </Button>
        </div>

        {/* Output Panel */}
        <div className="space-y-5">
          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Tailored Resume</CardTitle>
                  <CardDescription>AI-optimized for this specific role</CardDescription>
                </div>
                {tailoredResume && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      {copied ? <CheckCheck className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDownload}>
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              {tailoredResume ? (
                <Tabs defaultValue="preview">
                  <TabsList className="mb-3">
                    <TabsTrigger value="preview">Preview</TabsTrigger>
                    <TabsTrigger value="raw">Raw text</TabsTrigger>
                  </TabsList>
                  <TabsContent value="preview">
                    <div className="prose prose-sm prose-invert max-w-none whitespace-pre-wrap text-sm leading-relaxed text-foreground rounded-lg bg-muted p-4 min-h-64">
                      {tailoredResume}
                    </div>
                  </TabsContent>
                  <TabsContent value="raw">
                    <Textarea
                      value={tailoredResume}
                      onChange={(e) => setTailoredResume(e.target.value)}
                      className="min-h-64 font-mono text-xs resize-none"
                    />
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="flex flex-col items-center justify-center min-h-64 text-center rounded-lg border border-dashed border-border">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-8 w-8 text-muted-foreground animate-spin mb-3" />
                      <p className="text-sm text-muted-foreground">Analyzing job description and rewriting...</p>
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-8 w-8 text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground">Your tailored resume will appear here</p>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {addedKeywords.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Keywords added</CardTitle>
                <CardDescription className="text-xs">Terms from the job description woven into your resume</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {addedKeywords.map((kw) => (
                    <Badge key={kw} variant="secondary" className="text-xs">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
