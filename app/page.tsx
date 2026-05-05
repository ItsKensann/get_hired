import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, User, Zap, Globe } from "lucide-react";
import Link from "next/link";

const features = [
  {
    href: "/resume",
    icon: FileText,
    title: "Resume Tailor",
    description: "Paste a job description and let AI rewrite your resume to match — keywords, tone, and all.",
    badge: "AI-powered",
  },
  {
    href: "/profile",
    icon: User,
    title: "My Profile",
    description: "Save your personal info, work history, and education. The Chrome extension uses this to autofill applications.",
    badge: "Autofill source",
  },
];

const steps = [
  { icon: User, step: "1", text: "Fill out your profile with your details" },
  { icon: Globe, step: "2", text: "Load the extension from /extension/dist in Chrome" },
  { icon: Zap, step: "3", text: "Click the extension on any job application to autofill" },
  { icon: FileText, step: "4", text: "Use Resume Tailor to customize your resume per job" },
];

export default function Home() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground mt-2 text-base">
          Your AI-powered job search co-pilot. Tailor your resume and autofill applications in seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        {features.map(({ href, icon: Icon, title, description, badge }) => (
          <Link key={href} href={href}>
            <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-primary/10 w-fit">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-xs">{badge}</Badge>
                </div>
                <CardTitle className="text-lg group-hover:text-primary transition-colors">{title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Getting started</CardTitle>
          <CardDescription>Set up GetHired in 4 steps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {steps.map(({ icon: Icon, step, text }) => (
              <div key={step} className="flex items-start gap-3">
                <div className="flex items-center justify-center h-7 w-7 rounded-full bg-primary/10 shrink-0">
                  <span className="text-xs font-bold text-primary">{step}</span>
                </div>
                <p className="text-sm text-muted-foreground pt-0.5">{text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
