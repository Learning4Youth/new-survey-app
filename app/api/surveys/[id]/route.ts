import { NextResponse } from "next/server";
import {
  deleteSurvey,
  getResponsesBySurvey,
  getSurveyById,
  updateSurvey,
} from "@/lib/survey-store";

export const revalidate = 0;

type Params = {
  params: { id: string };
};

export async function GET(_request: Request, { params }: Params) {
  const survey = getSurveyById(params.id);
  if (!survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  const responses = getResponsesBySurvey(params.id);
  return NextResponse.json({ survey, responses });
}

export async function PUT(request: Request, { params }: Params) {
  const survey = getSurveyById(params.id);
  if (!survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updated = updateSurvey(params.id, body);
    return NextResponse.json({ survey: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update survey" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const deleted = deleteSurvey(params.id);
  if (!deleted) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true }, { status: 204 });
}
