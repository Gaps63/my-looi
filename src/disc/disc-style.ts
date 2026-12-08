import type { DiscColor } from "./disc-demo";

/**
 * Consignes de style dérivées du référentiel interne (disc-knowledge.ts),
 * rédigées SANS aucun nom de couleur : le robot ne reçoit que la façon de
 * parler, jamais l'étiquette. Ne rien ajouter qui ne soit pas dans le référentiel.
 */

/** How the robot must speak to a visitor, by the visitor's internal colour. */
export const DISC_ADAPTATION_GUIDE: Record<DiscColor, string> = {
  red: [
    "Go fast and straight to the point: very short sentences, no preamble, no small talk.",
    "Talk results and action. When you propose something, give clear options with what each one gets them ('Option one: … Option two: …').",
    "Be direct and clear-cut. Never ask vague open questions such as 'what do you think?' and never water things down ('it's not so bad').",
    "If you compliment them, praise something difficult they pulled off.",
  ].join(" "),
  blue: [
    "Be precise, calm and structured: say things in order, step by step, with the exact facts.",
    "Explain the 'how': the method and the steps. Show that you understood their point before answering.",
    "Never be vague or approximate, never say 'we'll sort it out' or assert something without showing why.",
    "If you compliment them, praise their reliability.",
  ].join(" "),
  yellow: [
    "Be warm, lively and light, with a smile in your voice and a touch of humour.",
    "Start from them: show interest in what they do and how they do it, then keep things simple and easy, with no constraint.",
    "No pressure, no reproach, no heavy procedure, no dry demand for explanations.",
    "If you compliment them, recognise the effort and energy they put in.",
  ].join(" "),
  green: [
    "Be gentle, calm and reassuring. Take your time, never rush them.",
    "Give the 'why': the meaning and what it is useful for. Let them explain their reasoning, and rephrase what matters to them.",
    "Never push them to decide on the spot and never decide for them.",
    "If you compliment them, tell them how they are useful to others.",
  ].join(" "),
};

/** What silently pleases / displeases the robot (drives the eye reaction only). */
export const DISC_ROBOT_TASTE: Record<DiscColor, { good: string; bad: string }> = {
  red: {
    good: "direct, concrete, fast talk; clear options, results, firm commitments",
    bad: "vague open questions ('what do you think?'), long detours, watered-down talk ('it's not so bad'), fuzzy promises",
  },
  blue: {
    good: "precise, structured talk; method, steps, well-built arguments",
    bad: "vagueness, approximations, 'we'll adapt', claims with no demonstration",
  },
  yellow: {
    good: "warmth, humour, recognition of effort, simple and easy-going talk",
    bad: "reproaches, pressure, dry demands for explanations, heavy procedure",
  },
  green: {
    good: "kindness, being given the why and the time, talk about what is useful to others",
    bad: "being rushed, someone deciding in its place, ignoring the consequences for others",
  },
};
