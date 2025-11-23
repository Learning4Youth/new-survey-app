import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BarChart3, Lock, MessageSquare, Wand2 } from "lucide-react";

import { AuthButtons } from "@/components/auth-buttons";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getResponsesBySurvey, listSurveys } from "@/lib/survey-store";

export default function Home() {
  const surveys = listSurveys();
  const sampleSurvey = surveys.find((survey) => survey.isPublic);
  const totalResponses = surveys.reduce(
    (acc, survey) => acc + getResponsesBySurvey(survey.id).length,
    0,
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-sky-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image src="/codeguide-logo.png" alt="Survey IQ" width={48} height={48} className="rounded-lg" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Survey Intelligence Platform</p>
              <p className="text-lg font-semibold">AI-backed insights for every survey</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <AuthButtons />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <section className="py-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                Built with secure auth, survey builder, and AI summaries
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-parkinsans font-bold leading-tight">
                Launch, distribute, and analyze surveys with{" "}
                <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 bg-clip-text text-transparent">
                  AI-powered clarity.
                </span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Create structured questionnaires, collect responses securely, and turn raw feedback into themes,
                sentiment, and recommendations in minutes.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/dashboard" className="flex items-center gap-2">
                    Go to dashboard <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                {sampleSurvey ? (
                  <Button asChild size="lg" variant="outline">
                    <Link href={`/surveys/${sampleSurvey.id}`}>
                      Preview public survey
                    </Link>
                  </Button>
                ) : null}
                <span className="text-sm text-muted-foreground">Admin-only access, single role ready.</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { title: "Secure Auth", detail: "bcrypt hashing, sessions, protected routes", icon: <Lock className="h-4 w-4" /> },
                  { title: "Survey Builder", detail: "Text, choice, checkbox, ratings", icon: <MessageSquare className="h-4 w-4" /> },
                  { title: "AI Insights", detail: "Themes, stats, export ready", icon: <Wand2 className="h-4 w-4" /> },
                ].map((item) => (
                  <Card key={item.title} className="border-dashed">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <span className="text-primary">{item.icon}</span>
                        {item.title}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{item.detail}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            <Card className="overflow-hidden shadow-lg shadow-sky-100/60 dark:shadow-none">
              <CardHeader className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 text-white">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="h-5 w-5" />
                  Live admin snapshot
                </CardTitle>
                <CardDescription className="text-slate-200">
                  Monitor active surveys, completion, and AI summaries at a glance.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 p-6">
                <div className="grid grid-cols-2 gap-3">
                  <Metric label="Active surveys" value={surveys.filter((s) => s.status === "active").length} />
                  <Metric label="Drafts" value={surveys.filter((s) => s.status === "draft").length} />
                  <Metric label="Responses" value={totalResponses} />
                  <Metric label="AI reports" value="On demand" />
                </div>
                <div className="rounded-lg border bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm font-semibold mb-1">Recent highlights</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Engagement Pulse is live with anonymous responses.</li>
                    <li>• AI summary ready for leadership read-out.</li>
                    <li>• Public link protected with response limits.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {[
            {
              title: "Create & publish",
              description:
                "Configure titles, dates, visibility, and question types. Publish with a single toggle and share a public URL or QR.",
            },
            {
              title: "Collect & validate",
              description:
                "Mobile-ready forms with required fields, response limits, anonymous mode, and data sanitation on submit.",
            },
            {
              title: "Analyze & export",
              description:
                "Request AI summaries, sentiment checks, and themed highlights. Export CSV snapshots anytime.",
            },
          ].map((item) => (
            <Card key={item.title} className="bg-white/70 dark:bg-slate-950/40">
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border bg-white px-3 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
