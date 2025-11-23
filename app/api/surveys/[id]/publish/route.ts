import { NextResponse } from "next/server";
import { getSurveyById, publishSurvey } from "@/lib/survey-store";

type Params = {
  params: { id: string };
};

export const revalidate = 0;

export async function POST(_request: Request, { params }: Params) {
  const survey = getSurveyById(params.id);
  if (!survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  const updated = publishSurvey(params.id);
  return NextResponse.json({ survey: updated });
}
