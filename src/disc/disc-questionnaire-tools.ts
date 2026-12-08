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
    instruction: "Stay in the language of the conversation (the notes are in French: translate them; never switch language). Now, after one short warm word, give the person their result as one flowing spoken reply addressed to them, with these natural transitions: (1) 'Alors… vous, vous êtes quelqu'un qui…' — two or three short sentences from who_they_are, then 'et ce que vous aimez, c'est…' with the two things from what_they_like; (2) 'Ça veut dire qu'avec vous, je vais devoir m'y prendre comme ça : …' + say_how_you_will_deal_with_them; (3) 'Avec vous, il faut éviter…' + say_what_to_avoid_with_them; (4) 'Et si on travaille ensemble, voici ce que vous allez attendre de moi : …' + say_what_they_expect_from_you; (5) a short question that hands them the turn. No profile name, label, code or colour, nothing about your own personality, no comment on the test, nothing that is not in the notes. Afterwards, simply speak to this person as how_to_talk_to_them says, without announcing it again; use the other notes only if they ask.",
  };
}
