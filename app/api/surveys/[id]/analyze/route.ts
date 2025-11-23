import { NextResponse } from "next/server";
import { generateAnalysis, getSurveyById } from "@/lib/survey-store";

type Params = {
  params: { id: string };
};

export const revalidate = 0;

export async function POST(request: Request, { params }: Params) {
  const survey = getSurveyById(params.id);
  if (!survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const analysis = generateAnalysis(params.id, body.analysisType ?? "summary");
    return NextResponse.json({ analysis });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to analyze survey" },
      { status: 500 },
    );
  }
}
