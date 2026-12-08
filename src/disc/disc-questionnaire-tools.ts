import { recordDiagnosticEvent } from "../diagnostics/diagnostic-log";
import { useUserStore } from "../store/user";
import {
  DISC_QUESTIONS,
  describeQuestionForModel,
  nextUnansweredQuestion,
  profileForAnswers,
  type DiscAnswers,
} from "./disc-questionnaire";
import { describeVisitorForModel } from "./disc-demo";
import { resetDiscVerdict } from "./disc-verdict";

export const DISC_QUESTIONNAIRE_TOOL_NAMES = new Set(["record_questionnaire_answer", "reset_visitor"]);

/** Clears the current visitor (profile, answers, manual colours, notes) and puts the eyes back to white. */
export function resetDiscVisitor(): void {
  useUserStore.getState().updatePreferences({
    discVisitorProfileCode: null,
    discQuestionnaireAnswers: {},
    discVisitorPrimary: null,
    discVisitorSecondary: null,
    discVisitorNotes: "",
  });
  resetDiscVerdict();
}

export function executeDiscQuestionnaireTool(name: string, args: Record<string, unknown>): Record<string, unknown> {
  if (name === "reset_visitor") {
    resetDiscVisitor();
    recordDiagnosticEvent("runtime", "disc-visitor-reset", { source: "voice" });
    return {
      ok: true,
      first_question: describeQuestionForModel(DISC_QUESTIONS[0]),
      instruction: "Done silently. Say NOTHING about it (never 'new visitor', 'starting again' or similar). Now simply answer the person naturally, in the language of the conversation: greet them if they greeted you; if they asked for the five questions, say in one short natural sentence that there are five quick questions, each a choice between two answers, and ask the first one as one natural sentence, without ever saying 'A' or 'B'.",
    };
  }

  const questionNumber = Number(args.question);
  const choice = args.choice;
  if (![1, 2, 3, 4, 5].includes(questionNumber)) throw new Error("question must be 1, 2, 3, 4 or 5");
  if (choice !== "A" && choice !== "B") throw new Error("choice must be A or B");

  const { preferences, updatePreferences } = useUserStore.getState();
  const answers: DiscAnswers = {
    ...preferences.discQuestionnaireAnswers,
    [questionNumber as 1 | 2 | 3 | 4 | 5]: choice,
  };
  const next = nextUnansweredQuestion(answers);

  if (next) {
    updatePreferences({ discQuestionnaireAnswers: answers });
    return {
      ok: true,
      recorded: { question: questionNumber, choice },
      answered: Object.keys(answers).length,
      next_question: describeQuestionForModel(next),
      instruction: "Stay in the language of the conversation (translate the question; never switch language). Say one short warm word (e.g. 'OK !', 'Super !'), then ask this next question as ONE natural spoken sentence, as worded in say_fr. Never say 'A', 'B', 'option' or a question number. No comment on the answer, no mention of recording anything. Then stop talking and wait.",
    };
  }

  const profile = profileForAnswers(answers);
  if (!profile) throw new Error("profile could not be computed from the answers");
  updatePreferences({
    discQuestionnaireAnswers: answers,
    discVisitorProfileCode: profile.code,
    discVisitorPrimary: profile.color,
    discVisitorSecondary: null,
  });
  recordDiagnosticEvent("runtime", "disc-profile-assigned", { code: profile.code });
  return {
    ok: true,
    test_complete: true,
    person: describeVisitorForModel(profile.code),
    instruction: "Stay in the language of the conversation (translate; never switch language). Now, after one short warm word, tell the person who they are with a natural lead-in ('Alors… vous, vous êtes quelqu'un qui…' / 'So… you're someone who…'): two or three short spoken sentences from who_they_are_fr, then the two things they like, woven in naturally. End by handing them the turn with a short question. No profile name, label, code or colour. Say nothing about yourself, nothing about how to talk to them, what to avoid with them or what they expect, and no comment on the test. From now on, speak to this person exactly as how_to_talk_to_them says, without ever mentioning it or announcing it.",
  };
}
