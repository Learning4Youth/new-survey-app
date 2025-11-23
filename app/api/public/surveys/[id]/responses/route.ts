import { NextResponse } from "next/server";
import { addResponse, getPublicSurveyById } from "@/lib/survey-store";

type Params = {
  params: { id: string };
};

export const revalidate = 0;

export async function POST(request: Request, { params }: Params) {
  const survey = getPublicSurveyById(params.id);
  if (!survey) {
    return NextResponse.json({ error: "Survey not available" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const response = addResponse(params.id, {
      respondentIdentifier: body.respondentIdentifier,
      answers: body.answers ?? [],
      metadata: body.metadata,
    });
    return NextResponse.json({ response }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to submit response" },
      { status: 400 },
    );
  }
}
