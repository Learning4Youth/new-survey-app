import { NextResponse } from "next/server";
import { getPublicSurveyById } from "@/lib/survey-store";

type Params = {
  params: { id: string };
};

export const revalidate = 0;

export async function GET(_request: Request, { params }: Params) {
  const survey = getPublicSurveyById(params.id);

  if (!survey) {
    return NextResponse.json({ error: "Survey not available" }, { status: 404 });
  }

  return NextResponse.json({
    survey: {
      id: survey.id,
      title: survey.title,
      description: survey.description,
      status: survey.status,
      questions: survey.questions,
      startDate: survey.startDate,
      endDate: survey.endDate,
      anonymousResponses: survey.anonymousResponses,
    },
  });
}
