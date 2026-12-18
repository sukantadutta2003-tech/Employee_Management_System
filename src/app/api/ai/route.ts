import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJson, getConfiguredAiProvider } from '@/lib/ai';
import {
  AiCoachResult,
  AiEmployeeGrowthResult,
  AiTeamBriefResult,
  MonthlyAttendanceSummary,
  Review,
} from '@/types/crystal';

type AiRequestBody =
  | {
      mode: 'coach';
      employeeName: string;
      roleTitle: string;
      reviewMonth: string;
      scores: { output_quality: number; attendance: number; teamwork: number };
      draftComment: string;
      attendanceSummary?: MonthlyAttendanceSummary;
      recentHistory?: Array<{
        review_month: string;
        output_quality: number;
        attendance: number;
        teamwork: number;
        comment: string;
      }>;
    }
  | {
      mode: 'team-brief';
      reviewMonth: string;
      totalEmployees: number;
      reviews: Review[];
    }
  | {
      mode: 'employee-growth';
      employeeName: string;
      roleTitle: string;
      reviews: Review[];
    };

export async function POST(req: NextRequest) {
  if (!getConfiguredAiProvider()) {
    return NextResponse.json(
      {
        error:
          'AI API key is not configured yet. Add GEMINI_API_KEY (free via Google AI Studio) or GROQ_API_KEY to .env.local and restart the dev server.',
        missingKey: true,
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as AiRequestBody;

    if (body.mode === 'coach') {
      const systemPrompt = `You are a practical operations HR coach for Crystal Group (a Cold Chain Solution company).
Help a manager turn rough check-in notes and 1-5 dimension scores into constructive, specific, fair monthly feedback.
Never invent operational events or metrics that are not implied by the manager's notes or recent history.
If a dimension score is <= 3 and the draft comment ignores it or sounds overly positive without addressing it, flag alignmentStatus as "needs_attention".
Return valid JSON with exact keys:
{
  "alignmentStatus": "aligned" | "needs_attention",
  "alignmentNote": "1-2 sentences checking whether the written note matches the 1-5 scores",
  "improvedComment": "2-3 sentences of clear, respectful, actionable manager feedback referencing the scores/notes",
  "nextMonthAction": "1 concrete, measurable focus goal for next month"
}`;

      const userPrompt = JSON.stringify({
        employeeName: body.employeeName,
        roleTitle: body.roleTitle,
        reviewMonth: body.reviewMonth,
        scores: body.scores,
        dailyAttendanceSummary:
          body.attendanceSummary && body.attendanceSummary.totalMarked > 0
            ? body.attendanceSummary
            : undefined,
        draftComment: body.draftComment || '(Manager left comment blank — draft constructive feedback aligned strictly to the scores and role context.)',
        recentHistory: body.recentHistory ?? [],
      });

      const { data, providerLabel } = await generateStructuredJson<
        Omit<AiCoachResult, 'provider'>
      >(systemPrompt, userPrompt);

      return NextResponse.json({
        provider: providerLabel,
        alignmentStatus:
          data.alignmentStatus === 'needs_attention' ? 'needs_attention' : 'aligned',
        alignmentNote: data.alignmentNote || 'Scores and feedback reviewed.',
        improvedComment: data.improvedComment || body.draftComment,
        nextMonthAction: data.nextMonthAction || 'Review progress in next monthly check-in.',
      } satisfies AiCoachResult);
    }

    if (body.mode === 'team-brief') {
      if (!body.reviews || body.reviews.length === 0) {
        return NextResponse.json(
          { error: 'At least one review is needed to generate a Team Pulse Brief.' },
          { status: 400 }
        );
      }

      const systemPrompt = `You are an operations people-analytics assistant for Crystal Group (Cold Chain Solutions).
Analyze the submitted monthly performance reviews for the team and produce a sharp executive pulse brief for the Operations Manager.
Base every statement strictly on the provided reviews.
Return valid JSON with exact keys:
{
  "headline": "1 crisp sentence summarizing team performance for this month",
  "strengths": ["2-3 concise bullet strings highlighting genuine strengths backed by the reviews"],
  "watchouts": ["2-3 concise bullet strings highlighting risks, score dips, or gaps"],
  "priorityFollowUps": [
    { "employeeName": "Exact Name", "reason": "Short reason based on scores/comments (max 3 items)" }
  ]
}`;

      const compactReviews = body.reviews.map((r) => ({
        employee: r.employee_name,
        output_quality: r.output_quality,
        attendance: r.attendance,
        teamwork: r.teamwork,
        overall: r.overall_score,
        comment: r.comment,
      }));

      const userPrompt = JSON.stringify({
        reviewMonth: body.reviewMonth,
        reviewedCount: body.reviews.length,
        totalTeamSize: body.totalEmployees,
        reviews: compactReviews,
      });

      const { data, providerLabel } = await generateStructuredJson<
        Omit<AiTeamBriefResult, 'provider'>
      >(systemPrompt, userPrompt);

      return NextResponse.json({
        provider: providerLabel,
        headline: data.headline || 'Team check-in summary generated.',
        strengths: Array.isArray(data.strengths) ? data.strengths.slice(0, 3) : [],
        watchouts: Array.isArray(data.watchouts) ? data.watchouts.slice(0, 3) : [],
        priorityFollowUps: Array.isArray(data.priorityFollowUps)
          ? data.priorityFollowUps.slice(0, 3)
          : [],
      } satisfies AiTeamBriefResult);
    }

    if (body.mode === 'employee-growth') {
      if (!body.reviews || body.reviews.length === 0) {
        return NextResponse.json(
          { error: 'No review history available yet to synthesize.' },
          { status: 400 }
        );
      }

      const systemPrompt = `You are a supportive career growth coach for an employee at Crystal Group (Cold Chain Solutions).
Synthesize the employee's monthly manager reviews chronologically into an encouraging, grounded personal growth digest.
Do not invent facts beyond the manager comments and scores provided.
Return valid JSON with exact keys:
{
  "trajectorySummary": "2 sentences summarizing score trend and feedback progression across months",
  "recurringStrengths": ["2-3 specific strengths praised by the manager"],
  "focusHabits": ["3 concrete, practical habits for next month tied to lowest scores or manager notes"]
}`;

      const compactHistory = [...body.reviews]
        .sort((a, b) => a.review_month.localeCompare(b.review_month))
        .map((r) => ({
          month: r.review_month,
          output_quality: r.output_quality,
          attendance: r.attendance,
          teamwork: r.teamwork,
          comment: r.comment,
        }));

      const userPrompt = JSON.stringify({
        employeeName: body.employeeName,
        roleTitle: body.roleTitle,
        history: compactHistory,
      });

      const { data, providerLabel } = await generateStructuredJson<
        Omit<AiEmployeeGrowthResult, 'provider'>
      >(systemPrompt, userPrompt);

      return NextResponse.json({
        provider: providerLabel,
        trajectorySummary:
          data.trajectorySummary || 'Consistent monthly check-in history recorded.',
        recurringStrengths: Array.isArray(data.recurringStrengths)
          ? data.recurringStrengths.slice(0, 3)
          : [],
        focusHabits: Array.isArray(data.focusHabits)
          ? data.focusHabits.slice(0, 3)
          : [],
      } satisfies AiEmployeeGrowthResult);
    }

    return NextResponse.json({ error: 'Unsupported AI mode.' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected AI error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
