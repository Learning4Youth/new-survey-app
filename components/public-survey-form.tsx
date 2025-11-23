/* eslint-disable react/no-array-index-key */
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { type Survey, type SurveyQuestion } from "@/lib/survey-store";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  survey: Survey;
};

type FormValue = string | string[] | number;

export function PublicSurveyForm({ survey }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, FormValue>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const progress = useMemo(() => {
    if (!survey.questions.length) return 0;
    const answered = survey.questions.filter((question) => {
      const value = values[question.id];
      if (question.questionType === "checkbox") {
        return Array.isArray(value) && value.length > 0;
      }
      return value !== undefined && value !== "";
    }).length;

    return Math.round((answered / survey.questions.length) * 100);
  }, [survey.questions, values]);

  const updateValue = (question: SurveyQuestion, value: FormValue) => {
    setValues((prev) => ({ ...prev, [question.id]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const answers = survey.questions.map((question) => {
      const value = values[question.id];
      return {
        questionId: question.id,
        answerText:
          question.questionType === "text_short" || question.questionType === "text_long"
            ? (value as string | undefined)
            : undefined,
        answerData:
          question.questionType === "rating"
            ? value ?? null
            : question.questionType === "checkbox" || question.questionType === "multiple_choice"
              ? value ?? []
              : undefined,
      };
    });

    try {
      const res = await fetch(`/api/public/surveys/${survey.id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit responses");
        setIsSubmitting(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/"), 1200);
    } catch (err) {
      setError("Unexpected error while submitting responses");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <Card className="max-w-3xl mx-auto">
        <CardHeader className="text-center">
          <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto" />
          <CardTitle>Thanks for your time!</CardTitle>
          <CardDescription>Your responses have been captured.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline">{survey.status}</Badge>
          {survey.anonymousResponses ? <Badge variant="secondary">Anonymous</Badge> : null}
        </div>
        <CardTitle className="text-2xl">{survey.title}</CardTitle>
        <CardDescription>{survey.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {survey.questions
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((question, index) => (
              <QuestionBlock
                key={question.id}
                question={question}
                index={index}
                value={values[question.id]}
                onChange={(value) => updateValue(question, value)}
              />
            ))}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Submit responses
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function QuestionBlock({
  question,
  index,
  value,
  onChange,
}: {
  question: SurveyQuestion;
  index: number;
  value?: FormValue;
  onChange: (value: FormValue) => void;
}) {
  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">
            {index + 1}. {question.questionText}
          </p>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {question.questionType.replace("_", " ")} {question.isRequired ? "• Required" : ""}
          </p>
        </div>
      </div>

      {question.questionType === "text_short" ? (
        <Input
          placeholder="Type your answer"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          required={question.isRequired}
        />
      ) : null}

      {question.questionType === "text_long" ? (
        <Textarea
          placeholder="Share your thoughts"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          required={question.isRequired}
        />
      ) : null}

      {question.questionType === "multiple_choice" ? (
        <RadioGroup
          value={(value as string) ?? ""}
          onValueChange={(val) => onChange(val)}
          required={question.isRequired}
        >
          {question.options?.map((option, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <RadioGroupItem value={option} id={`${question.id}-${idx}`} />
              <Label htmlFor={`${question.id}-${idx}`}>{option}</Label>
            </div>
          ))}
        </RadioGroup>
      ) : null}

      {question.questionType === "checkbox" ? (
        <div className="space-y-2">
          {question.options?.map((option, idx) => {
            const current = (value as string[]) ?? [];
            const checked = current.includes(option);
            return (
              <div key={idx} className="flex items-center space-x-2">
                <Checkbox
                  id={`${question.id}-checkbox-${idx}`}
                  checked={checked}
                  onCheckedChange={(state) => {
                    if (state) {
                      onChange([...current, option]);
                    } else {
                      onChange(current.filter((v) => v !== option));
                    }
                  }}
                />
                <Label htmlFor={`${question.id}-checkbox-${idx}`}>{option}</Label>
              </div>
            );
          })}
        </div>
      ) : null}

      {question.questionType === "rating" ? (
        <div className="space-y-2">
          <Slider
            value={[Number(value ?? 3)]}
            min={question.settings?.min ?? 1}
            max={question.settings?.max ?? 5}
            step={1}
            onValueChange={(val) => onChange(val[0])}
          />
          <p className="text-xs text-muted-foreground">
            {question.settings?.min ?? 1} = Low · {question.settings?.max ?? 5} = High
          </p>
        </div>
      ) : null}
    </div>
  );
}
