import { recordDiagnosticEvent } from "../diagnostics/diagnostic-log";
import { useUserStore } from "../store/user";
import {
  DISC_QUESTIONS,
  describeQuestionForModel,
  nextUnansweredQuestion,
  profileForAnswers,
  type DiscAnswers,
} from "./disc-questionnaire";
import { DISC_COLORS, DISC_COLOR_LABELS, describeVisitorForModel, type DiscColor } from "./disc-demo";
import { DISC_PROFILES } from "./disc-profiles";
import { DISC_VISITOR_CARDS } from "./disc-style";
import { conversationLanguageReminder, resetConversationLanguage } from "./disc-language-tracker";
import { resetDiscVerdict } from "./disc-verdict";

export const DISC_QUESTIONNAIRE_TOOL_NAMES = new Set(["record_questionnaire_answer", "reset_visitor", "set_visitor_profile"]);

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
  // A different person may speak another language: forget which one was being spoken.
  resetConversationLanguage();
}

/**
 * The team announces who the next person is, without the five questions
 * (by voice through set_visitor_profile, or from the settings screen).
 * A profile announced this way has no test answers: that is how it is told
 * apart from a result obtained through the questions.
 */
export function presetDiscVisitorProfile(code: string): boolean {
  const profile = DISC_PROFILES.find((item) => item.code === code);
  if (!profile) return false;
  resetDiscVisitor();
  useUserStore.getState().updatePreferences({
    discVisitorProfileCode: profile.code,
    discVisitorPrimary: profile.color,
    discVisitorSecondary: null,
  });
  recordDiagnosticEvent("runtime", "disc-profile-preset", { code: profile.code });
  return true;
}

/** Last time the current visitor answered a question or got their result (0 = not in this app run). */
let lastVisitorActivityAt = 0;
const VISITOR_STALE_AFTER_MS = 15 * 60_000;

/**
 * Called when a conversation session starts: forgets test answers and result left over
 * from a previous app run or from more than 15 minutes ago, so that nobody inherits
 * somebody else's answers.
 */
export function expireStaleDiscVisitor(now: number = Date.now()): boolean {
  const { preferences, updatePreferences } = useUserStore.getState();
  const hasAnswers = Object.keys(preferences.discQuestionnaireAnswers ?? {}).length > 0;
  const hasResult = Boolean(preferences.discVisitorProfileCode);
  if (!hasAnswers && !hasResult) return false;
  // A profile announced by the team (no test answers) stays until it is replaced.
  if (hasResult && !hasAnswers) return false;
  if (lastVisitorActivityAt > 0 && now - lastVisitorActivityAt <= VISITOR_STALE_AFTER_MS) return false;
  updatePreferences({
    discQuestionnaireAnswers: {},
    ...(hasResult ? { discVisitorProfileCode: null, discVisitorPrimary: null, discVisitorSecondary: null } : {}),
  });
  resetDiscVerdict();
  resetConversationLanguage();
  recordDiagnosticEvent("runtime", "disc-visitor-reset", { source: "stale" });
  return true;
}

export function executeDiscQuestionnaireTool(name: string, args: Record<string, unknown>): Record<string, unknown> {
  if (name === "reset_visitor") {
    resetDiscVisitor();
    lastVisitorActivityAt = 0;
    recordDiagnosticEvent("runtime", "disc-visitor-reset", { source: "voice" });
    return {
      ok: true,
      visitor_changed: true,
      first_question: describeQuestionForModel(DISC_QUESTIONS[0]),
      instruction: "Done silently. Say NOTHING about it (never 'new visitor', 'starting again' or similar). Now simply answer the person naturally, in the language of the conversation: greet them if they greeted you; if they asked for the five questions, say in one short natural sentence that there are five quick questions, each a choice between two answers, and ask the first one as one natural sentence, without ever saying 'A' or 'B'.",
    };
  }

  if (name === "set_visitor_profile") {
    const number = Number(args.profile_number);
    const profile = Number.isInteger(number) ? DISC_PROFILES[number - 1] : undefined;
    const color = typeof args.color === "string" && DISC_COLORS.includes(args.color as DiscColor) ? (args.color as DiscColor) : null;
    const action = args.action === "give_result" || args.action === "describe_profile" ? args.action : "announce";
    if (profile && action === "describe_profile") {
      // Information for the team: the current visitor is left untouched.
      return {
        reply_language: conversationLanguageReminder(),
        ok: true,
        profile_name: profile.name,
        profile: describeVisitorForModel(profile.code),
        instruction: "Describe this profile now to the team member, in natural spoken sentences (the notes are in French: translate if needed): 'Le/La <profile_name>, c'est quelqu'un qui…' from who_they_are, what they like, how to deal with them, what to avoid with them and what they expect. You may say the profile's name. No colour, no code. Then hand the turn back.",
      };
    }
    if (profile && action === "give_result") {
      presetDiscVisitorProfile(profile.code);
      return {
        reply_language: conversationLanguageReminder(),
        ok: true,
        visitor_changed: true,
        person: describeVisitorForModel(profile.code),
        instruction: "Give this result NOW, without asking anything and without the five questions, as one flowing spoken reply addressed to the person in front of you (the notes are in French: translate if needed), with these natural transitions: (1) 'Alors… vous, vous êtes quelqu'un qui…' — two or three short sentences from who_they_are, then 'et ce que vous aimez, c'est…' with the two things from what_they_like; (2) 'Ça veut dire qu'avec vous, je vais devoir m'y prendre comme ça : …' + say_how_you_will_deal_with_them; (3) 'Avec vous, il faut éviter…' + say_what_to_avoid_with_them; (4) 'Et si on travaille ensemble, voici ce que vous allez attendre de moi : …' + say_what_they_expect_from_you; (5) a short question that hands them the turn. No colour, no code, nothing about your own personality. Afterwards, speak to this person as how_to_talk_to_them says, without announcing it again.",
      };
    }
    if (profile) {
      presetDiscVisitorProfile(profile.code);
      return {
        ok: true,
        visitor_changed: true,
        confirm_to_the_team: `Profil ${number}, ${profile.name}`,
        person: describeVisitorForModel(profile.code),
        instruction: "Confirm to the team member in ONE short sentence, repeating exactly confirm_to_the_team (in the language they spoke). Say nothing else and wait. When the next person talks to you, speak to them as how_to_talk_to_them says from your first word; do not offer the five questions. If they or the team ask for their profile, give it at once.",
      };
    }
    if (color) {
      resetDiscVisitor();
      useUserStore.getState().updatePreferences({ discVisitorPrimary: color });
      recordDiagnosticEvent("runtime", "disc-profile-preset", { color });
      return {
        ok: true,
        visitor_changed: true,
        confirm_to_the_team: `Couleur ${DISC_COLOR_LABELS[color].fr}`,
        how_to_talk_to_them: DISC_VISITOR_CARDS[color].style,
        instruction: "Confirm to the team member in ONE short sentence, repeating exactly confirm_to_the_team (in the language they spoke). Say nothing else and wait. When the next person talks to you, speak to them as how_to_talk_to_them says from your first word, without announcing it.",
      };
    }
    throw new Error("Give profile_number (1 to 16) or color (red, blue, yellow, green). Ask the team member to repeat the profile number.");
  }

  const questionNumber = Number(args.question);
  const choice = args.choice;
  if (![1, 2, 3, 4, 5].includes(questionNumber)) throw new Error("question must be 1, 2, 3, 4 or 5");
  if (choice !== "A" && choice !== "B") throw new Error("choice must be A or B");

  const { preferences, updatePreferences } = useUserStore.getState();
  // The five questions always restart from zero: an answer to question 1, or any answer
  // once a result already exists, begins a NEW test. Without this, answers left over from
  // a previous test completed the new one after a single question.
  const startsNewTest = questionNumber === 1 || Boolean(preferences.discVisitorProfileCode);
  let visitorChanged = false;
  if (startsNewTest && (Object.keys(preferences.discQuestionnaireAnswers ?? {}).length > 0 || preferences.discVisitorProfileCode)) {
    visitorChanged = Boolean(preferences.discVisitorProfileCode);
    resetDiscVisitor();
    recordDiagnosticEvent("runtime", "disc-visitor-reset", { source: "new-test" });
  }
  const previousAnswers: DiscAnswers = startsNewTest ? {} : { ...useUserStore.getState().preferences.discQuestionnaireAnswers };
  // Keep only the answers to earlier questions: going back to a question restarts from there.
  const answers: DiscAnswers = {};
  for (const key of [1, 2, 3, 4, 5] as const) {
    if (key < questionNumber && previousAnswers[key]) answers[key] = previousAnswers[key];
  }
  answers[questionNumber as 1 | 2 | 3 | 4 | 5] = choice;
  lastVisitorActivityAt = Date.now();
  const next = nextUnansweredQuestion(answers);

  if (next) {
    updatePreferences({ discQuestionnaireAnswers: answers });
    return {
      reply_language: conversationLanguageReminder(),
      ok: true,
      ...(visitorChanged ? { visitor_changed: true } : {}),
      recorded: { question: questionNumber, choice },
      answered: Object.keys(answers).length,
      next_question: describeQuestionForModel(next),
      instruction: "Follow reply_language (translate the question; never switch language). Say one short warm word (e.g. 'OK !', 'Super !'), then ask this next question as ONE natural spoken sentence, as worded in say_fr. Never say 'A', 'B', 'option' or a question number. No comment on the answer, no mention of recording anything. Then stop talking and wait.",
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
    reply_language: conversationLanguageReminder(),
    ok: true,
    visitor_changed: true,
    test_complete: true,
    person: describeVisitorForModel(profile.code),
    instruction: "Follow reply_language for the WHOLE reply, warm word included (the notes are in French: translate them if needed; never start in one language and continue in another). Now, after one short warm word, give the person their result as one flowing spoken reply addressed to them, with these natural transitions: (1) 'Alors… vous, vous êtes quelqu'un qui…' — two or three short sentences from who_they_are, then 'et ce que vous aimez, c'est…' with the two things from what_they_like; (2) 'Ça veut dire qu'avec vous, je vais devoir m'y prendre comme ça : …' + say_how_you_will_deal_with_them; (3) 'Avec vous, il faut éviter…' + say_what_to_avoid_with_them; (4) 'Et si on travaille ensemble, voici ce que vous allez attendre de moi : …' + say_what_they_expect_from_you; (5) a short question that hands them the turn. No profile name, label, code or colour, nothing about your own personality, no comment on the test, nothing that is not in the notes. Afterwards, simply speak to this person as how_to_talk_to_them says, without announcing it again; use the other notes only if they ask.",
  };
}
