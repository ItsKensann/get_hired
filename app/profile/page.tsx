"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Save, Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface WorkEntry {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  field: string;
  graduationYear: string;
}

interface Profile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  website: string;
  summary: string;
  skills: string;
  workHistory: WorkEntry[];
  education: EducationEntry[];
}

const emptyProfile: Profile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  location: "",
  linkedIn: "",
  website: "",
  summary: "",
  skills: "",
  workHistory: [],
  education: [],
};

function uid() {
  return Math.random().toString(36).slice(2);
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data && !data.error) setProfile({ ...emptyProfile, ...data });
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  function setField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  function addWork() {
    setField("workHistory", [
      ...profile.workHistory,
      { id: uid(), company: "", title: "", startDate: "", endDate: "", description: "" },
    ]);
  }

  function updateWork(id: string, field: keyof WorkEntry, value: string) {
    setField(
      "workHistory",
      profile.workHistory.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  }

  function removeWork(id: string) {
    setField("workHistory", profile.workHistory.filter((w) => w.id !== id));
  }

  function addEducation() {
    setField("education", [
      ...profile.education,
      { id: uid(), school: "", degree: "", field: "", graduationYear: "" },
    ]);
  }

  function updateEducation(id: string, field: keyof EducationEntry, value: string) {
    setField(
      "education",
      profile.education.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  }

  function removeEducation(id: string) {
    setField("education", profile.education.filter((e) => e.id !== id));
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Profile saved. The extension will use this data for autofill.");
    } catch {
      toast.error("Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto pb-16">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground mt-2">
            This data is used by the Chrome extension to autofill job application forms.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} size="lg">
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Profile
        </Button>
      </div>

      <div className="space-y-6">
        {/* Personal Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Information</CardTitle>
            <CardDescription>Basic contact details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First name</Label>
                <Input id="firstName" value={profile.firstName} onChange={(e) => setField("firstName", e.target.value)} placeholder="Jane" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last name</Label>
                <Input id="lastName" value={profile.lastName} onChange={(e) => setField("lastName", e.target.value)} placeholder="Smith" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={profile.email} onChange={(e) => setField("email", e.target.value)} placeholder="jane@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={profile.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={profile.location} onChange={(e) => setField("location", e.target.value)} placeholder="New York, NY" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="linkedIn">LinkedIn URL</Label>
                <Input id="linkedIn" value={profile.linkedIn} onChange={(e) => setField("linkedIn", e.target.value)} placeholder="linkedin.com/in/janesmith" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">Website / Portfolio</Label>
              <Input id="website" value={profile.website} onChange={(e) => setField("website", e.target.value)} placeholder="janesmith.dev" />
            </div>
          </CardContent>
        </Card>

        {/* Summary & Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Summary & Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="summary">Professional summary</Label>
              <Textarea
                id="summary"
                value={profile.summary}
                onChange={(e) => setField("summary", e.target.value)}
                placeholder="A brief professional summary (2-3 sentences)..."
                className="min-h-24 resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="skills">Skills</Label>
              <Textarea
                id="skills"
                value={profile.skills}
                onChange={(e) => setField("skills", e.target.value)}
                placeholder="TypeScript, React, Node.js, Python, AWS..."
                className="min-h-16 resize-none"
              />
              <p className="text-xs text-muted-foreground">Comma-separated list of skills</p>
            </div>
          </CardContent>
        </Card>

        {/* Work History */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Work History</CardTitle>
                <CardDescription>Most recent first</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={addWork}>
                <Plus className="h-4 w-4 mr-1" /> Add role
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {profile.workHistory.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No work history added yet.</p>
            )}
            {profile.workHistory.map((w, i) => (
              <div key={w.id}>
                {i > 0 && <Separator className="mb-5" />}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div className="space-y-1.5">
                        <Label>Company</Label>
                        <Input value={w.company} onChange={(e) => updateWork(w.id, "company", e.target.value)} placeholder="Acme Corp" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Title</Label>
                        <Input value={w.title} onChange={(e) => updateWork(w.id, "title", e.target.value)} placeholder="Software Engineer" />
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="mt-6 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeWork(w.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Start date</Label>
                      <Input value={w.startDate} onChange={(e) => updateWork(w.id, "startDate", e.target.value)} placeholder="Jan 2022" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>End date</Label>
                      <Input value={w.endDate} onChange={(e) => updateWork(w.id, "endDate", e.target.value)} placeholder="Present" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Description</Label>
                    <Textarea
                      value={w.description}
                      onChange={(e) => updateWork(w.id, "description", e.target.value)}
                      placeholder="Key responsibilities and achievements..."
                      className="min-h-20 resize-none text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Education */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Education</CardTitle>
              </div>
              <Button variant="outline" size="sm" onClick={addEducation}>
                <Plus className="h-4 w-4 mr-1" /> Add education
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {profile.education.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No education added yet.</p>
            )}
            {profile.education.map((e, i) => (
              <div key={e.id}>
                {i > 0 && <Separator className="mb-5" />}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div className="space-y-1.5">
                        <Label>School</Label>
                        <Input value={e.school} onChange={(ev) => updateEducation(e.id, "school", ev.target.value)} placeholder="MIT" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Degree</Label>
                        <Input value={e.degree} onChange={(ev) => updateEducation(e.id, "degree", ev.target.value)} placeholder="B.S." />
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="mt-6 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeEducation(e.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Field of study</Label>
                      <Input value={e.field} onChange={(ev) => updateEducation(e.id, "field", ev.target.value)} placeholder="Computer Science" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Graduation year</Label>
                      <Input value={e.graduationYear} onChange={(ev) => updateEducation(e.id, "graduationYear", ev.target.value)} placeholder="2021" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
