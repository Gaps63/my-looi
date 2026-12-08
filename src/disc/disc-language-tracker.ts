/**
 * Suit la langue que le robot est en train de parler, pour la rappeler au
 * modèle aux moments où il a tendance à basculer en anglais (résultats
 * d'outils et consignes internes, rédigés en anglais).
 */
export type SpokenLanguage = "French" | "English" | "Arabic";

const FRENCH_WORDS = new Set([
  "le", "la", "les", "des", "du", "un", "une", "et", "ou", "est", "êtes", "vous", "je", "tu", "que", "qui", "pour", "avec",
  "pas", "ce", "c'est", "ça", "plutôt", "quelqu'un", "votre", "vos", "sur", "dans", "alors", "bonjour", "très", "bien", "oui",
  "aux", "yeux", "autres", "pire", "mieux", "aimez", "éviter", "moi", "comme", "quoi", "de", "en", "il", "elle", "nous",
  "ne", "au", "mon", "ma", "son", "sa", "si", "mais", "suis", "sont", "avez", "ai", "j'ai", "d'accord", "parle", "français",
]);
const ENGLISH_WORDS = new Set([
  "the", "you", "are", "is", "and", "or", "to", "of", "what", "someone", "with", "your", "it", "that", "this", "for", "in",
  "hello", "hi", "great", "got", "so", "do", "would", "rather", "who", "not", "others", "worst", "like", "avoid", "me", "how",
  "i", "i'll", "i'm", "let's", "we", "can", "now", "from", "have", "be", "my", "sure", "speak", "english", "but", "if", "when", "they",
]);

const OTHER_LANGUAGE_WORDS = new Set([
  "el", "los", "las", "es", "y", "usted", "para", "con", "por", "muy", "qué", "cómo", "che", "sono", "per", "della", "gli",
  "più", "und", "der", "die", "das", "ist", "nicht", "sie", "não", "você", "com", "uma", "hola", "ciao", "hallo", "olá",
]);

/** Returns the language of a spoken sentence, "other" for another language, or null when too short to tell. */
export function detectSpokenLanguage(text: string): SpokenLanguage | "other" | null {
  const clean = text.trim().toLowerCase();
  if (!clean) return null;
  const arabicChars = (clean.match(/[؀-ۿ]/g) ?? []).length;
  if (arabicChars >= 4) return "Arabic";
  const words = clean.replace(/[.,!?;:«»"()…]/g, " ").replace(/[’]/g, "'").split(/\s+/).filter(Boolean);
  if (words.length < 3) return null;
  let french = (clean.match(/[éèêàùçîôâûœ]/g) ?? []).length > 0 ? 1 : 0;
  let english = 0;
  for (const word of words) {
    if (FRENCH_WORDS.has(word)) french += 1;
    if (ENGLISH_WORDS.has(word)) english += 1;
  }
  // Spanish, Italian, Portuguese and German share words and accents with French: rule them out first.
  let other = (clean.match(/[¿¡ñáíóúãõßäöü]/g) ?? []).length > 0 ? 2 : 0;
  for (const word of words) if (OTHER_LANGUAGE_WORDS.has(word)) other += 1;
  if (other >= 2 && other >= english) return "other";
  if (french >= 2 && french > english) return "French";
  if (english >= 2 && english > french) return "English";
  // A real sentence in neither French, English nor Arabic: another language.
  if (words.length >= 5 && french + english <= 1) return "other";
  return null;
}

let currentLanguage: SpokenLanguage | null = null;

/** Call with each full sentence the robot has just spoken. */
export function noteRobotSpoke(text: string): void {
  const detected = detectSpokenLanguage(text);
  if (detected === "other") currentLanguage = null;
  else if (detected) currentLanguage = detected;
}

export function resetConversationLanguage(): void {
  currentLanguage = null;
}

/** One short imperative sentence reminding the model which language to keep speaking. */
export function conversationLanguageReminder(): string {
  return currentLanguage
    ? `LANGUAGE: you are speaking ${currentLanguage} with this person. Your whole next reply must be in ${currentLanguage}, from its first word. Not one word in another language.`
    : "LANGUAGE: your whole next reply must be in the same language as your previous reply, from its first word.";
}
