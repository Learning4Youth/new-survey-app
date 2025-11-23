import { notFound } from "next/navigation";

import { PublicSurveyForm } from "@/components/public-survey-form";
import { getPublicSurveyById } from "@/lib/survey-store";

type Params = {
  params: { id: string };
};

export default function PublicSurveyPage({ params }: Params) {
  const survey = getPublicSurveyById(params.id);

  if (!survey) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <PublicSurveyForm survey={survey} />
      </div>
    </div>
  );
}
