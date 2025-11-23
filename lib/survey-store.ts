import { randomUUID } from "crypto";

export type QuestionType =
  | "text_short"
  | "text_long"
  | "multiple_choice"
  | "checkbox"
  | "rating"
  | "file_upload";

export type SurveyQuestion = {
  id: string;
  surveyId: string;
  questionText: string;
  questionType: QuestionType;
  isRequired: boolean;
  orderIndex: number;
  options?: string[];
  settings?: {
    min?: number;
    max?: number;
  };
};

export type Survey = {
  id: string;
  createdBy: string;
  title: string;
  description?: string;
  status: "draft" | "active" | "closed" | "archived";
  isPublic: boolean;
  anonymousResponses: boolean;
  maxResponses?: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  questions: SurveyQuestion[];
};

export type SurveyAnswer = {
  questionId: string;
  answerText?: string;
  answerData?: string[] | number;
  filePath?: string;
};

export type SurveyResponse = {
  id: string;
  surveyId: string;
  respondentIdentifier?: string;
  ipAddress?: string;
  userAgent?: string;
  startedAt: string;
  submittedAt?: string;
  isComplete: boolean;
  metadata?: Record<string, unknown>;
  answers: SurveyAnswer[];
};

export type AiAnalysis = {
  id: string;
  surveyId: string;
  analysisType: string;
  prompt: string;
  result: Record<string, unknown>;
  resultText: string;
  tokensUsed: number;
  modelVersion: string;
  createdAt: string;
};

type SurveyStore = {
  surveys: Survey[];
  responses: SurveyResponse[];
  analyses: AiAnalysis[];
};

const createSeededStore = (): SurveyStore => {
  const surveyId = randomUUID();
  const now = new Date().toISOString();
  const questions: SurveyQuestion[] = [
    {
      id: randomUUID(),
      surveyId,
      questionText: "How satisfied are you with your current work environment?",
      questionType: "rating",
      isRequired: true,
      orderIndex: 1,
      settings: { min: 1, max: 5 },
    },
    {
      id: randomUUID(),
      surveyId,
      questionText: "Which benefits do you value the most?",
      questionType: "checkbox",
      isRequired: false,
      orderIndex: 2,
      options: ["Flexible hours", "Health coverage", "Learning budget", "Remote work"],
    },
    {
      id: randomUUID(),
      surveyId,
      questionText: "Share one change that would improve your day-to-day experience.",
      questionType: "text_long",
      isRequired: true,
      orderIndex: 3,
    },
  ];

  return {
    surveys: [
      {
        id: surveyId,
        createdBy: "admin",
        title: "Employee Engagement Pulse",
        description: "Quick check-in to understand sentiment, focus areas, and opportunities.",
        status: "active",
        isPublic: true,
        anonymousResponses: true,
        maxResponses: 500,
        startDate: now,
        endDate: undefined,
        createdAt: now,
        updatedAt: now,
        questions,
      },
    ],
    responses: [
      {
        id: randomUUID(),
        surveyId,
        startedAt: now,
        submittedAt: now,
        isComplete: true,
        answers: [
          { questionId: questions[0].id, answerData: 4 },
          { questionId: questions[1].id, answerData: ["Flexible hours", "Remote work"] },
          { questionId: questions[2].id, answerText: "More clarity on priorities every week." },
        ],
        metadata: { department: "Product", region: "EMEA" },
      },
      {
        id: randomUUID(),
        surveyId,
        startedAt: now,
        submittedAt: now,
        isComplete: true,
        answers: [
          { questionId: questions[0].id, answerData: 5 },
          { questionId: questions[1].id, answerData: ["Learning budget"] },
          { questionId: questions[2].id, answerText: "Keep the focus time blocks in the mornings." },
        ],
        metadata: { department: "Engineering", region: "NA" },
      },
    ],
    analyses: [],
  };
};

const getStore = (): SurveyStore => {
  const globalWithStore = globalThis as typeof globalThis & {
    __surveyStore?: SurveyStore;
  };

  if (!globalWithStore.__surveyStore) {
    globalWithStore.__surveyStore = createSeededStore();
  }

  return globalWithStore.__surveyStore as SurveyStore;
};

const updateTimestamp = (survey: Survey) => {
  survey.updatedAt = new Date().toISOString();
};

export const listSurveys = () => {
  const store = getStore();
  return store.surveys;
};

export const getSurveyById = (id: string) => {
  const store = getStore();
  return store.surveys.find((survey) => survey.id === id);
};

export const getPublicSurveyById = (id: string) => {
  const survey = getSurveyById(id);

  if (!survey) return null;
  if (!survey.isPublic || survey.status !== "active") return null;

  return survey;
};

type CreateSurveyInput = {
  title: string;
  description?: string;
  isPublic?: boolean;
  anonymousResponses?: boolean;
  maxResponses?: number;
  startDate?: string;
  endDate?: string;
  questions: Array<
    Pick<
      SurveyQuestion,
      "questionText" | "questionType" | "isRequired" | "orderIndex" | "options" | "settings"
    >
  >;
};

export const createSurvey = (input: CreateSurveyInput) => {
  const store = getStore();
  const id = randomUUID();
  const now = new Date().toISOString();

  const questions: SurveyQuestion[] = input.questions.map((q) => ({
    ...q,
    id: randomUUID(),
    surveyId: id,
    options: q.options ?? [],
    settings: q.settings,
  }));

  const survey: Survey = {
    id,
    createdBy: "admin",
    title: input.title,
    description: input.description,
    status: "draft",
    isPublic: input.isPublic ?? false,
    anonymousResponses: input.anonymousResponses ?? true,
    maxResponses: input.maxResponses,
    startDate: input.startDate,
    endDate: input.endDate,
    createdAt: now,
    updatedAt: now,
    questions,
  };

  store.surveys.unshift(survey);
  return survey;
};

type UpdateSurveyInput = Partial<
  Pick<
    Survey,
    "title" | "description" | "status" | "isPublic" | "anonymousResponses" | "maxResponses" | "startDate" | "endDate"
  >
> & {
  questions?: SurveyQuestion[];
};

export const updateSurvey = (id: string, updates: UpdateSurveyInput) => {
  const survey = getSurveyById(id);
  if (!survey) return null;

  Object.assign(survey, updates);
  if (updates.questions) {
    survey.questions = updates.questions.map((q) => ({ ...q, surveyId: id }));
  }

  updateTimestamp(survey);
  return survey;
};

export const publishSurvey = (id: string) => {
  const survey = getSurveyById(id);
  if (!survey) return null;

  survey.status = "active";
  survey.isPublic = true;
  updateTimestamp(survey);

  return survey;
};

type AddResponseInput = {
  respondentIdentifier?: string;
  answers: SurveyAnswer[];
  metadata?: Record<string, unknown>;
};

export const addResponse = (surveyId: string, input: AddResponseInput) => {
  const store = getStore();
  const survey = getSurveyById(surveyId);

  if (!survey) {
    throw new Error("Survey not found");
  }

  if (survey.status !== "active") {
    throw new Error("Survey is not accepting responses");
  }

  if (survey.maxResponses && survey.maxResponses <= getResponsesBySurvey(surveyId).length) {
    throw new Error("Response limit reached");
  }

  const requiredQuestions = survey.questions.filter((q) => q.isRequired);
  const answeredIds = new Set(input.answers.map((a) => a.questionId));

  const missing = requiredQuestions.filter((q) => !answeredIds.has(q.id));
  if (missing.length > 0) {
    throw new Error("Missing required answers");
  }

  const response: SurveyResponse = {
    id: randomUUID(),
    surveyId,
    respondentIdentifier: input.respondentIdentifier,
    startedAt: new Date().toISOString(),
    submittedAt: new Date().toISOString(),
    isComplete: true,
    metadata: input.metadata,
    answers: input.answers,
  };

  store.responses.unshift(response);
  return response;
};

export const getResponsesBySurvey = (surveyId: string) => {
  const store = getStore();
  return store.responses.filter((response) => response.surveyId === surveyId);
};

export const getAnalysesBySurvey = (surveyId: string) => {
  const store = getStore();
  return store.analyses.filter((analysis) => analysis.surveyId === surveyId);
};

export const deleteSurvey = (surveyId: string) => {
  const store = getStore();
  const before = store.surveys.length;

  store.surveys = store.surveys.filter((survey) => survey.id !== surveyId);
  store.responses = store.responses.filter((response) => response.surveyId !== surveyId);
  store.analyses = store.analyses.filter((analysis) => analysis.surveyId !== surveyId);

  return store.surveys.length < before;
};

export const generateAnalysis = (surveyId: string, analysisType = "summary") => {
  const survey = getSurveyById(surveyId);
  if (!survey) throw new Error("Survey not found");

  const responses = getResponsesBySurvey(surveyId).filter((r) => r.isComplete);
  const totalResponses = responses.length;
  const completionRate =
    survey.maxResponses && survey.maxResponses > 0
      ? Number(((totalResponses / survey.maxResponses) * 100).toFixed(1))
      : 100;

  const questionInsights = survey.questions.map((q) => {
    const answers = responses.flatMap((r) =>
      r.answers.filter((a) => a.questionId === q.id)
    );

    if (q.questionType === "rating") {
      const ratings = answers
        .map((a) => (typeof a.answerData === "number" ? a.answerData : undefined))
        .filter((v): v is number => typeof v === "number");
      const average =
        ratings.reduce((acc, curr) => acc + curr, 0) / (ratings.length || 1);
      return {
        questionId: q.id,
        type: q.questionType,
        summary: {
          average: Number(average.toFixed(2)),
          responses: ratings.length,
        },
      };
    }

    if (q.questionType === "multiple_choice" || q.questionType === "checkbox") {
      const counts: Record<string, number> = {};
      answers.forEach((a) => {
        const selections = Array.isArray(a.answerData) ? a.answerData : [];
        selections.forEach((value) => {
          counts[value] = (counts[value] || 0) + 1;
        });
      });
      return {
        questionId: q.id,
        type: q.questionType,
        summary: counts,
      };
    }

    const highlights = answers
      .map((a) => a.answerText)
      .filter(Boolean)
      .slice(0, 3);

    return {
      questionId: q.id,
      type: q.questionType,
      summary: { highlights },
    };
  });

  const modelVersion = "local-mock-gpt";
  const analysis: AiAnalysis = {
    id: randomUUID(),
    surveyId,
    analysisType,
    prompt: "Summarize survey responses for admin insights.",
    result: {
      totalResponses,
      completionRate,
      questionInsights,
    },
    resultText: `Processed ${totalResponses} responses. Completion rate is ${completionRate}%. Key questions summarized.`,
    tokensUsed: Math.max(120, questionInsights.length * 40),
    modelVersion,
    createdAt: new Date().toISOString(),
  };

  const store = getStore();
  store.analyses.unshift(analysis);
  return analysis;
};
