import { NextResponse } from "next/server";
import {
  createSurvey,
  getResponsesBySurvey,
  listSurveys,
} from "@/lib/survey-store";

export const revalidate = 0;

export async function GET() {
  const surveys = listSurveys().map((survey) => ({
    ...survey,
    responseCount: getResponsesBySurvey(survey.id).length,
  }));
  return NextResponse.json({ surveys });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.questions) {
      return NextResponse.json(
        { error: "title and questions are required" },
        { status: 400 },
      );
    }

    const survey = createSurvey({
      title: body.title,
      description: body.description,
      isPublic: body.isPublic ?? false,
      anonymousResponses: body.anonymousResponses ?? true,
      maxResponses: body.maxResponses,
      startDate: body.startDate,
      endDate: body.endDate,
      questions: body.questions,
    });

    return NextResponse.json({ survey }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create survey" },
      { status: 500 },
    );
  }
}
