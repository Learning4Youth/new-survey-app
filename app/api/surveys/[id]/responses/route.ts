import { NextResponse } from "next/server";
import { getResponsesBySurvey, getSurveyById } from "@/lib/survey-store";

type Params = {
  params: { id: string };
};

export const revalidate = 0;

export async function GET(_request: Request, { params }: Params) {
  const survey = getSurveyById(params.id);
  if (!survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  const responses = getResponsesBySurvey(params.id);
  return NextResponse.json({ responses });
}
