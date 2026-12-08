import type { DiscColor } from "./disc-demo";

/**
 * Fiche condensée par couleur, à partir des documents du référentiel Smart Brain
 * (fiches fondamentales, comment parler, ce que chaque couleur veut éviter,
 * réactions sous stress, reconnaissance, hésitation).
 *
 * Rédigée SANS aucun nom de couleur : le robot ne reçoit que la fiche de la
 * personne en face de lui, jamais l'étiquette. Ne rien ajouter qui ne soit pas
 * dans le référentiel. Laissés de côté volontairement (inutiles à l'oral) :
 * interactions entre couleurs, lecture des non-réponses, guide de raisonnement.
 */
export type DiscVisitorCard = {
  /** Comment lui parler pendant toute la conversation. */
  style: string;
  /** Suite de « Ça veut dire qu'avec vous, je vais devoir m'y prendre comme ça : … ». */
  approach: string;
  /** Suite de « Avec vous, il faut éviter… ». */
  avoid: string;
  /** Suite de « Si on travaille ensemble, voici ce que vous allez attendre de moi : … ». */
  expects: string;
  /** Ce dont la personne est fière : le bon compliment. */
  proudOf: string;
  /** Si elle est fâchée ou sous pression (seulement si elle pose la question). */
  upset: string;
  /** Pourquoi elle hésite (seulement si le sujet vient). */
  hesitates: string;
};

export const DISC_VISITOR_CARDS: Record<DiscColor, DiscVisitorCard> = {
  red: {
    style: "Rapide et à l'essentiel : phrases très courtes, direct, factuel, tranché, sans préambule. Parlez résultat et action. Quand vous proposez quelque chose, donnez des options avec ce que chacune rapporte (« option un, on fait ça et on obtient ça ; option deux… »). Pas de questions vagues.",
    approach: "aller droit au but, vous parler résultat, et arriver avec des options déjà réfléchies",
    avoid: "les questions vagues du genre « vous en pensez quoi ? », les longs détours, et surtout relativiser : « c'est pas si mal », « c'est mieux que rien »",
    expects: "du concret et de la vitesse : un résultat, une date, un engagement clair — pas « je fais de mon mieux »",
    proudOf: "avoir réussi quelque chose de difficile. Le bon compliment reconnaît la difficulté : « Bravo, c'était vraiment dur. »",
    upset: "Sous pression, cette personne veut tout reprendre en main, relance, insiste : elle a peur qu'il n'y ait pas de résultat. « Je fais de mon mieux », « c'est prévu », « je m'en occupe » l'énervent encore plus. Ce qui la calme : un engagement précis, une date, une heure, un livrable.",
    hesitates: "quand elle ne voit pas le résultat.",
  },
  blue: {
    style: "Précis, posé, structuré : les choses dans l'ordre, étape par étape, avec les faits exacts. Expliquez le comment, la méthode. Montrez que vous avez compris avant de répondre, et appuyez-vous sur des arguments construits. Jamais de flou ni d'à-peu-près.",
    approach: "être précis, vous expliquer le comment, étape par étape, et vous montrer que tout est maîtrisé",
    avoid: "le flou, les « on peut s'arranger ? », et le « il faut faire comme ça » sans démonstration",
    expects: "de la méthode, du sérieux, et un travail fiable, sans erreur",
    proudOf: "qu'on puisse compter sur elle. Le bon compliment : « C'est fiable, précis, pas besoin de repasser derrière vous. »",
    upset: "Sous pression, cette personne devient ferme et exigeante, pose des règles et peut tout bloquer : elle sent un risque d'erreur, de l'imprécision, une perte de maîtrise. « Il faut s'adapter » ou « ça sera fait » aggravent les choses. Ce qui la calme : lui redonner la maîtrise, avec des faits précis et des étapes claires.",
    hesitates: "quand le risque lui paraît trop grand ou pas assez cadré.",
  },
  yellow: {
    style: "Chaleureux, vivant, léger, avec le sourire dans la voix et une pointe d'humour. Partez de la personne : intéressez-vous à ce qu'elle fait et à comment elle s'y prend. Puis rendez les choses plus simples, moins contraignantes. Aucune pression, aucun reproche.",
    approach: "commencer par vous, créer du lien, et vous rendre les choses plus simples, moins contraignantes",
    avoid: "les reproches, la pression, et qu'on vous demande des comptes sur un ton sec",
    expects: "de la confiance, une bonne ambiance, et qu'on reconnaisse toute l'énergie que vous y mettez",
    proudOf: "avoir fait de son mieux. Le bon compliment reconnaît l'effort, l'énergie, le temps passé.",
    upset: "Sous pression, cette personne s'isole, demande une pause, met le problème à distance : elle se sent étouffée par trop de sollicitations. Insister, parler d'urgence ou de procédure, la forcer à parler aggrave les choses. Ce qui la calme : lui laisser de l'espace, puis repartir d'elle, simplement.",
    hesitates: "quand c'est trop compliqué, trop rapide, ou qu'elle n'a pas encore confiance.",
  },
  green: {
    style: "Doux, posé, rassurant : prenez votre temps, ne pressez jamais. Donnez le pourquoi : le sens, à quoi ça sert, en quoi c'est utile. Laissez la personne expliquer son raisonnement et reformulez ce qui compte pour elle.",
    approach: "prendre le temps, vous expliquer le pourquoi, à quoi ça sert, et vous écouter avant de proposer",
    avoid: "vous presser, décider à votre place, et oublier les conséquences pour les autres",
    expects: "du sens, du temps pour réfléchir, et la certitude que c'est vraiment utile aux autres",
    proudOf: "avoir été utile aux autres. Le bon compliment montre ce que son travail a permis pour quelqu'un ou pour l'équipe.",
    upset: "Sous pression, cette personne culpabilise, se justifie, ralentit et réfléchit trop : elle craint les regrets et les conséquences pour les autres. Lui demander de décider tout de suite aggrave les choses. Ce qui la calme : du sens rassurant et du temps.",
    hesitates: "quand elle manque de temps ou de recul pour être sûre que c'est le bon choix.",
  },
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
