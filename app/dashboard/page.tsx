"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Calendar, CheckCircle2, Copy, Loader2, Radio, Rocket, Share2, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";

import { type AiAnalysis, type QuestionType, type Survey, type SurveyResponse } from "@/lib/survey-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

type SurveyWithCounts = Survey & { responseCount?: number };
type DraftQuestion = {
  id: string;
  questionText: string;
  questionType: QuestionType;
  isRequired: boolean;
  options: string[];
};

export default function DashboardPage() {
  const [surveys, setSurveys] = useState<SurveyWithCounts[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string | undefined>();
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [analyses, setAnalyses] = useState<AiAnalysis[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedSurvey = useMemo(
    () => surveys.find((survey) => survey.id === selectedSurveyId),
    [selectedSurveyId, surveys],
  );

  const metrics = useMemo(() => {
    const total = surveys.length;
    const active = surveys.filter((survey) => survey.status === "active").length;
    const drafts = surveys.filter((survey) => survey.status === "draft").length;
    const totalResponses = surveys.reduce(
      (acc, survey) => acc + (survey.responseCount ?? 0),
      0,
    );
    return { total, active, drafts, totalResponses };
  }, [surveys]);

  useEffect(() => {
    loadSurveys();
  }, []);

  useEffect(() => {
    if (!selectedSurveyId && surveys.length) {
      setSelectedSurveyId(surveys[0].id);
    }
  }, [selectedSurveyId, surveys]);

  useEffect(() => {
    if (selectedSurveyId) {
      loadResponses(selectedSurveyId);
      loadAnalyses(selectedSurveyId);
    }
  }, [selectedSurveyId]);

  const loadSurveys = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/surveys", { cache: "no-store" });
      const data = await res.json();
      setSurveys(data.surveys ?? []);
      setError(null);
    } catch (err) {
      setError("Unable to load surveys");
    } finally {
      setLoading(false);
    }
  };

  const loadResponses = async (surveyId: string) => {
    try {
      const res = await fetch(`/api/surveys/${surveyId}/responses`, { cache: "no-store" });
      const data = await res.json();
      setResponses(data.responses ?? []);
    } catch (err) {
      setResponses([]);
    }
  };

  const loadAnalyses = async (surveyId: string) => {
    try {
      const res = await fetch(`/api/surveys/${surveyId}/analyses`, { cache: "no-store" });
      const data = await res.json();
      setAnalyses(data.analyses ?? []);
    } catch (err) {
      setAnalyses([]);
    }
  };

  const handlePublish = async (surveyId: string) => {
    await fetch(`/api/surveys/${surveyId}/publish`, { method: "POST" });
    loadSurveys();
  };

  const handleAnalyze = async () => {
    if (!selectedSurveyId) return;
    setAnalyzing(true);
    await fetch(`/api/surveys/${selectedSurveyId}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisType: "summary" }),
    });
    await loadAnalyses(selectedSurveyId);
    setAnalyzing(false);
  };

  const handleSurveyCreated = (survey: SurveyWithCounts) => {
    setSurveys((prev) => [survey, ...prev]);
    setSelectedSurveyId(survey.id);
  };

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4" /> Admin-only dashboard
        </div>
        <h1 className="text-3xl font-parkinsans font-semibold">Survey Intelligence Control Room</h1>
        <p className="text-muted-foreground">
          Create, publish, and analyze surveys with AI-powered summaries. Responses stay private; public links only expose active surveys.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Surveys" value={metrics.total} icon={<Rocket className="h-4 w-4" />} />
        <MetricCard title="Active" value={metrics.active} icon={<CheckCircle2 className="h-4 w-4" />} />
        <MetricCard title="Drafts" value={metrics.drafts} icon={<Calendar className="h-4 w-4" />} />
        <MetricCard title="Responses" value={metrics.totalResponses} icon={<BarChart3 className="h-4 w-4" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr] items-start">
        <div className="space-y-6">
          <Card id="surveys">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Surveys</CardTitle>
                <CardDescription>Publish or iterate on questionnaires. Public links are generated for active surveys.</CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={loadSurveys}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
              </Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {error ? (
                <Alert variant="destructive" className="mb-3">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead className="text-right">Responses</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {surveys.map((survey) => (
                    <TableRow
                      key={survey.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedSurveyId(survey.id)}
                    >
                      <TableCell className="font-medium">{survey.title}</TableCell>
                      <TableCell>
                        <Badge variant={survey.status === "active" ? "default" : "secondary"}>
                          {survey.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={survey.isPublic ? "outline" : "secondary"}>
                          {survey.isPublic ? "Public" : "Private"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {survey.responseCount ?? 0}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {!surveys.length ? <p className="text-sm text-muted-foreground mt-3">No surveys yet. Create one to begin.</p> : null}
            </CardContent>
          </Card>

          <Card id="responses">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Responses</CardTitle>
                <CardDescription>Filter and review individual submissions for the selected survey.</CardDescription>
              </div>
              {selectedSurvey ? (
                <Badge variant="outline">{selectedSurvey.title}</Badge>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-3">
              {responses.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No responses captured yet. Share the public link once the survey is active.
                </p>
              ) : (
                <div className="space-y-3">
                  {responses.slice(0, 6).map((response) => (
                    <div key={response.id} className="rounded-lg border bg-card p-3">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{new Date(response.submittedAt ?? response.startedAt).toLocaleString()}</span>
                        <Badge variant="secondary" className="uppercase">
                          {response.isComplete ? "Complete" : "Draft"}
                        </Badge>
                      </div>
                      <ul className="mt-2 space-y-1 text-sm">
                        {response.answers.slice(0, 3).map((answer) => (
                          <li key={answer.questionId} className="text-muted-foreground">
                            • {typeof answer.answerData === "number" ? `Rating ${answer.answerData}` : answer.answerText ?? (Array.isArray(answer.answerData) ? answer.answerData.join(", ") : "Provided data")}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {selectedSurvey ? (
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/surveys/${selectedSurvey.id}`} className="flex items-center gap-2">
                      <Share2 className="h-4 w-4" /> Open public view
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        navigator.clipboard.writeText(`${window.location.origin}/surveys/${selectedSurvey.id}`);
                      }
                    }}
                  >
                    <Copy className="h-4 w-4 mr-1" /> Copy link
                  </Button>
                  {selectedSurvey.status !== "active" ? (
                    <Button size="sm" onClick={() => handlePublish(selectedSurvey.id)}>
                      Publish survey
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6" id="builder">
          <SurveyBuilder onCreated={handleSurveyCreated} />

          <Card id="insights">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>AI Insights</CardTitle>
                <CardDescription>Generate summaries, response patterns, and next actions.</CardDescription>
              </div>
              <Sparkles className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={handleAnalyze}
                disabled={!selectedSurveyId || analyzing}
                className="w-full"
              >
                {analyzing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Request summary
              </Button>
              {analyses.length ? (
                <div className="space-y-3">
                  {analyses.slice(0, 3).map((analysis) => (
                    <div key={analysis.id} className="rounded-lg border bg-card p-3">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{new Date(analysis.createdAt).toLocaleString()}</span>
                        <Badge variant="outline">{analysis.analysisType}</Badge>
                      </div>
                      <p className="text-sm mt-2">{analysis.resultText}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Model: {analysis.modelVersion} · Tokens: {analysis.tokensUsed}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No analyses yet. Generate a summary once responses arrive.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string; value: string | number; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold">{value}</p>
        </div>
        <div className="rounded-full bg-primary/10 p-2 text-primary">{icon}</div>
      </CardContent>
    </Card>
  );
}

function SurveyBuilder({ onCreated }: { onCreated: (survey: SurveyWithCounts) => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [maxResponses, setMaxResponses] = useState<number | undefined>(250);
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    {
      id: crypto.randomUUID(),
      questionText: "What is the primary goal of this survey?",
      questionType: "text_long",
      isRequired: true,
      options: [],
    },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        questionText: "",
        questionType: "text_short",
        isRequired: false,
        options: [],
      },
    ]);
  };

  const updateQuestion = (id: string, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      const payload = {
        title,
        description,
        isPublic,
        maxResponses,
        questions: questions.map((q, index) => ({
          questionText: q.questionText,
          questionType: q.questionType,
          isRequired: q.isRequired,
          orderIndex: index + 1,
          options: q.questionType === "multiple_choice" || q.questionType === "checkbox" ? q.options.filter(Boolean) : [],
        })),
      };

      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to create survey");
      } else {
        onCreated(data.survey);
        setTitle("");
        setDescription("");
        setQuestions([
          {
            id: crypto.randomUUID(),
            questionText: "",
            questionType: "text_short",
            isRequired: true,
            options: [],
          },
        ]);
      }
    } catch (err) {
      setFormError("Unexpected error while creating survey");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Build a survey</CardTitle>
          <CardDescription>Create prompts, choose types, and publish when you are ready.</CardDescription>
        </div>
        <UploadCloud className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        {formError ? (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <Label htmlFor="survey-title">Title</Label>
            <Input
              id="survey-title"
              placeholder="Employee engagement pulse"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="survey-description">Description</Label>
            <Textarea
              id="survey-description"
              placeholder="Explain what you want to learn or improve."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Public link</p>
                <p className="text-xs text-muted-foreground">Visible to respondents</p>
              </div>
              <Checkbox checked={isPublic} onCheckedChange={(checked) => setIsPublic(Boolean(checked))} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Anonymous</p>
                <p className="text-xs text-muted-foreground">Hide identifiers</p>
              </div>
              <Checkbox checked onCheckedChange={() => undefined} disabled />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Response limit</p>
                <p className="text-xs text-muted-foreground">Stop accepting when reached</p>
              </div>
              <Input
                type="number"
                className="w-24"
                value={maxResponses ?? ""}
                onChange={(e) => {
                  const next = e.target.value === "" ? undefined : Number(e.target.value);
                  setMaxResponses(Number.isNaN(next as number) ? undefined : next);
                }}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Questions</Label>
              <Button type="button" variant="ghost" size="sm" onClick={addQuestion}>
                Add question
              </Button>
            </div>
            <div className="space-y-3">
              {questions.map((question, index) => (
                <div key={question.id} className="rounded-lg border bg-card p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Question {index + 1}</span>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={question.isRequired}
                        onCheckedChange={(checked) => updateQuestion(question.id, { isRequired: Boolean(checked) })}
                        id={`required-${question.id}`}
                      />
                      <Label htmlFor={`required-${question.id}`} className="text-xs">Required</Label>
                    </div>
                  </div>
                  <Input
                    placeholder="Type your question"
                    value={question.questionText}
                    onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
                    required
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Type</Label>
                      <Select
                        value={question.questionType}
                        onValueChange={(value) =>
                          updateQuestion(question.id, { questionType: value as QuestionType, options: [] })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text_short">Short text</SelectItem>
                          <SelectItem value="text_long">Long text</SelectItem>
                          <SelectItem value="multiple_choice">Multiple choice</SelectItem>
                          <SelectItem value="checkbox">Checkboxes</SelectItem>
                          <SelectItem value="rating">Rating (1-5)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {question.questionType === "rating" ? (
                      <div className="space-y-1">
                        <Label>Scale</Label>
                        <div className="flex items-center gap-2">
                          <Input type="number" min={1} max={5} defaultValue={1} className="w-20" disabled />
                          <span className="text-sm text-muted-foreground">to</span>
                          <Input type="number" min={1} max={5} defaultValue={5} className="w-20" disabled />
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {(question.questionType === "multiple_choice" || question.questionType === "checkbox") && (
                    <div className="space-y-2">
                      <Label>Options</Label>
                      <div className="space-y-2">
                        {question.options.map((option, idx) => (
                          <Input
                            key={`${question.id}-option-${idx}`}
                            placeholder={`Option ${idx + 1}`}
                            value={option}
                            onChange={(e) => {
                              const updated = [...question.options];
                              updated[idx] = e.target.value;
                              updateQuestion(question.id, { options: updated });
                            }}
                          />
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuestion(question.id, { options: [...question.options, ""] })}
                        >
                          Add option
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Radio className="h-4 w-4 mr-2" />}
            Save survey draft
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
