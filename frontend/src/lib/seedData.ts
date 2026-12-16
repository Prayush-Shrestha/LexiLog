import { addDays, getTodayKey } from "@/lib/dateUtils";
import type { JournalEntry, PurposeMode, WordBankItem } from "@/types/journal";

/**
 * Purpose-specific "Need an idea?" writing prompts for the Left Writing Page.
 */
export const WRITING_PROMPTS: Record<PurposeMode, string[]> = {
  journal: [
    "Describe one small moment today that unexpectedly made you smile or pause.",
    "What was the hardest part of your day, and how did you handle it?",
    "Write about a conversation you had recently that stuck in your mind.",
    "If you could replay one hour of today, which hour would it be and why?",
    "Describe your evening routine right now using sensory details (sounds, smells, light).",
  ],
  business: [
    "Write a concise end-of-day standup update summarizing what you completed, any blockers, and tomorrow's priority.",
    "Draft a polite follow-up email to a client whose feedback is delaying a project milestone.",
    "Summarize a key decision from a recent team meeting and outline the next two action items.",
    "Explain a technical or operational bottleneck to a non-technical stakeholder in 4–5 clear sentences.",
    "Write a short proposal recommending a process improvement that saves your team time.",
  ],
  study: [
    "Do you agree that daily handwriting improves memory retention more than typing? Present a clear argument.",
    "Discuss one major advantage and one drawback of remote education for university students.",
    "Summarize the core idea of an article, lecture, or chapter you studied recently.",
    "Explain how consistent micro-habits influence long-term language acquisition.",
    "Compare two different approaches to solving a complex problem in your field of study.",
  ],
};

/**
 * Purpose-specific quick-fill drafts for the "Fill Sample Entry" button.
 */
export const SAMPLE_DRAFTS: Record<PurposeMode, string[]> = {
  journal: [
    "Today i had a very busy morning becuase i woke up late and it was raining alot. After lunch, i goed to the quiet cafe near my house and walked through the park on the way back. It was a very nice afternoon and i feel happy about finishing my page.",
    "This evening I strolled near the river with my cousin and we talked about our travel plans. Even though I felt very tired from work, the fresh breeze was refreshing and gradually lifted my mood.",
  ],
  business: [
    "Hi team, today i checked the client onboarding dashboard and found a small problem in the billing sync. We need to talk about this in tomorrow's standup so we can fix it and send soon the updated report to the client. Please let me know if you can help.",
    "Following up on yesterday's sync, our engineering team has started to resolve the latency bottleneck. We will review the staging metrics by 3 p.m. and expedite the final release notes once we obtain QA sign-off.",
  ],
  study: [
    "Many students think that memorizing long word lists is a good way to prepare for exams. However, recent studies show that using new words in daily writing makes a big difference. Although it feels hard at first, active recall is very important for long-term fluency.",
    "While passive reading expands recognition, active writing tasks demonstrate far stronger retention. Consequently, learners who utilize spaced repetition alongside daily essays achieve substantial gains in academic precision.",
  ],
};

/**
 * Generates 4 consecutive days of realistic sample entries (64 -> 69 -> 74 -> 81)
 * tailored specifically to the active PurposeMode so Hijo vs. Aaja & the SVG chart shine immediately.
 */
export function createSeedEntriesForMode(
  purposeMode: PurposeMode
): Record<string, JournalEntry> {
  const today = getTodayKey();
  const d3 = addDays(today, -3);
  const d2 = addDays(today, -2);
  const yesterday = addDays(today, -1);
  const nowIso = new Date().toISOString();

  if (purposeMode === "business") {
    const list: JournalEntry[] = [
      {
        date: d3,
        purposeMode: "business",
        rawText:
          "today i checked the client report and found a problem with the numbers. i talked about it with my manager becuase we need to fix it and send soon before friday.",
        correctedText:
          "Today I checked the client report and found a problem with the numbers. I talked about it with my manager because we need to fix it and send it soon before Friday.",
        naturalRewrite:
          "Today I reviewed the client report and identified a discrepancy in the figures. I addressed it with my manager so we can resolve the issue and expedite delivery ahead of Friday.",
        scores: { grammar: 61, vocabulary: 64, fluency: 67, overall: 64 },
        deltaFromPrevious: null,
        previousDate: null,
        mistakes: [
          {
            original: "today i checked",
            correction: "Today I checked",
            reason: 'Capitalize sentence starts and the pronoun "I".',
          },
          {
            original: "becuase",
            correction: "because",
            reason: 'Correct spelling is "because".',
          },
          {
            original: "send soon",
            correction: "send it soon",
            reason: '"Send" needs an object ("send it soon" or "expedite delivery").',
          },
        ],
        vocabUpgrades: [
          {
            basic: "fix",
            advanced: "resolve",
            meaning: "Close out an operational issue cleanly and permanently.",
            example: "Our team will resolve the billing discrepancy by noon.",
          },
          {
            basic: "talk about",
            advanced: "address",
            meaning: "Discuss a topic directly in a workplace setting.",
            example: "Let us address the Q3 timeline risks in tomorrow's standup.",
          },
          {
            basic: "send soon",
            advanced: "expedite",
            meaning: "Accelerate delivery of a time-sensitive deliverable.",
            example: "I will expedite the revised proposal for client review.",
          },
        ],
        reusedWords: [],
        summaryNote:
          "Clear workplace update! Pin 'resolve' and 'expedite' to upgrade casual verbs in your next standup note.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
      {
        date: d2,
        purposeMode: "business",
        rawText:
          "In this morning's standup, we addressed the API delay and agreed on a realistic milestone. I didn't knew the design files were ready, so I will review them today and get feedback from QA.",
        correctedText:
          "In this morning's standup, we addressed the API delay and agreed on a realistic milestone. I didn't know the design files were ready, so I will review them today and get feedback from QA.",
        naturalRewrite:
          "During this morning's standup, we addressed the API delay and aligned on a realistic milestone. Now that the design assets are ready, I will review them today and obtain sign-off from QA.",
        scores: { grammar: 66, vocabulary: 70, fluency: 71, overall: 69 },
        deltaFromPrevious: 5,
        previousDate: d3,
        mistakes: [
          {
            original: "didn't knew",
            correction: "didn't know",
            reason: 'Always use the base verb "know" after "didn\'t".',
          },
        ],
        vocabUpgrades: [
          {
            basic: "get",
            advanced: "obtain",
            meaning: "Secure formal feedback, approval, or documentation.",
            example: "We need to obtain final sign-off from QA before release.",
          },
          {
            basic: "agreed on",
            advanced: "aligned on",
            meaning: "Reached shared team consensus on scope or priorities.",
            example: "Product and engineering aligned on the launch checklist.",
          },
          {
            basic: "delay",
            advanced: "bottleneck",
            meaning: "A congestion point slowing down project throughput.",
            example: "We removed the onboarding bottleneck ahead of Q4.",
          },
        ],
        reusedWords: ["address"],
        summaryNote:
          "Nice +5 pt jump! Great job reusing 'addressed' from your business vocabulary.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
      {
        date: yesterday,
        purposeMode: "business",
        rawText:
          "Yesterday we worked to resolve the client onboarding bottleneck before the weekly demo. I reviewed the updated checklist with support and shared a concise summary so every stakeholder knows the next step.",
        correctedText:
          "Yesterday we worked to resolve the client onboarding bottleneck before the weekly demo. I reviewed the updated checklist with Support and shared a concise summary so every stakeholder knows the next step.",
        naturalRewrite:
          "Yesterday we moved swiftly to resolve the client onboarding bottleneck ahead of the weekly demo. After reviewing the updated checklist with Support, I circulated a concise summary ensuring full stakeholder alignment.",
        scores: { grammar: 73, vocabulary: 75, fluency: 75, overall: 74 },
        deltaFromPrevious: 5,
        previousDate: d2,
        mistakes: [
          {
            original: "knows the next step",
            correction: "is aligned on the next steps",
            reason: "Polishes phrasing for crisp executive communication.",
          },
        ],
        vocabUpgrades: [
          {
            basic: "shared",
            advanced: "circulated",
            meaning: "Distributed an update or document across stakeholders.",
            example: "I circulated the post-meeting action items to the entire squad.",
          },
          {
            basic: "worked to",
            advanced: "prioritized",
            meaning: "Focused team effort on the highest-impact item first.",
            example: "We prioritized stabilizing the checkout flow before the campaign.",
          },
          {
            basic: "help",
            advanced: "facilitate",
            meaning: "Make a workflow or cross-team process run smoothly.",
            example: "Clear ownership will facilitate faster weekly releases.",
          },
        ],
        reusedWords: ["resolve"],
        summaryNote:
          "Strong executive tone! Zero spelling errors and clean use of 'resolve' and 'bottleneck'.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
      {
        date: today,
        purposeMode: "business",
        rawText:
          "This morning I aligned with our design lead to expedite the Q4 client proposal. We resolved the last pricing question, obtained finance sign-off, and circulated the final deck two hours ahead of schedule.",
        correctedText:
          "This morning I aligned with our design lead to expedite the Q4 client proposal. We resolved the last pricing question, obtained finance sign-off, and circulated the final deck two hours ahead of schedule.",
        naturalRewrite:
          "This morning I aligned with our design lead to expedite the Q4 client proposal. After resolving the final pricing item and obtaining Finance sign-off, we circulated the deck two hours ahead of schedule.",
        scores: { grammar: 81, vocabulary: 83, fluency: 81, overall: 82 },
        deltaFromPrevious: 8,
        previousDate: yesterday,
        mistakes: [],
        vocabUpgrades: [
          {
            basic: "ahead of schedule",
            advanced: "well ahead of the deadline",
            meaning: "Delivered comfortably early with buffer for review.",
            example: "The engineering milestone landed well ahead of the deadline.",
          },
          {
            basic: "pricing question",
            advanced: "pricing ambiguity",
            meaning: "An unclear detail in commercial terms requiring clarity.",
            example: "Clarifying pricing ambiguity early prevents contract delays.",
          },
          {
            basic: "final deck",
            advanced: "executive presentation",
            meaning: "A polished slide deck ready for leadership decision-making.",
            example: "She delivered a crisp executive presentation to the board.",
          },
        ],
        reusedWords: ["resolve", "expedite"],
        summaryNote:
          "Outstanding +8 pt leap! Crisp executive clarity and natural reuse of 'resolved' and 'expedite'.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
    ];
    return Object.fromEntries(list.map((e) => [e.date, e]));
  }

  if (purposeMode === "study") {
    const list: JournalEntry[] = [
      {
        date: d3,
        purposeMode: "study",
        rawText:
          "today i read a essay about memory and sleep. the writer thinks that sleep is very important for students becuase it helps them remember alot of facts before exams.",
        correctedText:
          "Today I read an essay about memory and sleep. The writer thinks that sleep is very important for students because it helps them remember a lot of facts before exams.",
        naturalRewrite:
          "Today I examined an academic essay on sleep and memory. The author contends that adequate rest plays a pivotal role in helping students retain complex material prior to examinations.",
        scores: { grammar: 60, vocabulary: 65, fluency: 67, overall: 64 },
        deltaFromPrevious: null,
        previousDate: null,
        mistakes: [
          {
            original: "a essay",
            correction: "an essay",
            reason: 'Use "an" before words beginning with a vowel sound.',
          },
          {
            original: "becuase",
            correction: "because",
            reason: 'Correct spelling is "because".',
          },
          {
            original: "alot",
            correction: "a lot",
            reason: '"A lot" is always written as two separate words.',
          },
        ],
        vocabUpgrades: [
          {
            basic: "important",
            advanced: "pivotal",
            meaning: "Of central, decisive importance to an outcome.",
            example: "Sleep plays a pivotal role in consolidating long-term memory.",
          },
          {
            basic: "thinks",
            advanced: "contends",
            meaning: "Presents a reasoned academic argument or claim.",
            example: "The author contends that spaced practice outperforms cramming.",
          },
          {
            basic: "remember",
            advanced: "retain",
            meaning: "Keep acquired knowledge accessible over time.",
            example: "Active recall helps learners retain nuanced vocabulary.",
          },
        ],
        reusedWords: [],
        summaryNote:
          "Good analytical foundation! Shift from informal 'thinks' and 'a lot' toward formal academic verbs.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
      {
        date: d2,
        purposeMode: "study",
        rawText:
          "Recent studies show that handwriting notes helps students understand hard topics better than typing. Although typing is faster, writing by hand encourages deeper processing of key arguments.",
        correctedText:
          "Recent studies show that handwriting notes helps students understand hard topics better than typing. Although typing is faster, writing by hand encourages deeper processing of key arguments.",
        naturalRewrite:
          "Recent empirical studies demonstrate that handwritten note-taking enables students to grasp complex concepts more effectively than typing. Although typing offers speed, handwriting fosters deeper cognitive processing.",
        scores: { grammar: 67, vocabulary: 70, fluency: 70, overall: 69 },
        deltaFromPrevious: 5,
        previousDate: d3,
        mistakes: [
          {
            original: "hard topics",
            correction: "complex concepts",
            reason: '"Complex concepts" fits an academic register better than "hard topics".',
          },
        ],
        vocabUpgrades: [
          {
            basic: "show",
            advanced: "demonstrate",
            meaning: "Establish clearly through research or logical proof.",
            example: "Multiple trials demonstrate the benefits of active recall.",
          },
          {
            basic: "hard",
            advanced: "complex",
            meaning: "Multi-layered and requiring structured analysis.",
            example: "Breaking down complex theories improves essay clarity.",
          },
          {
            basic: "helps",
            advanced: "enables",
            meaning: "Provides the means or capability to achieve an outcome.",
            example: "Structured outlining enables clearer paragraph transitions.",
          },
        ],
        reusedWords: [],
        summaryNote:
          "Clean +5 pt gain! Great use of 'Although' to build a balanced academic contrast.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
      {
        date: yesterday,
        purposeMode: "study",
        rawText:
          "While digital flashcards are convenient, pairing them with daily paragraph writing demonstrates far stronger retention. Furthermore, reviewing red-pen corrections prevents recurring grammar errors in formal essays.",
        correctedText:
          "While digital flashcards are convenient, pairing them with daily paragraph writing demonstrates far stronger retention. Furthermore, reviewing red-pen corrections prevents recurring grammar errors in formal essays.",
        naturalRewrite:
          "While digital flashcards offer convenience, integrating them with daily analytical writing demonstrates substantially stronger retention. Furthermore, systematically reviewing feedback mitigates recurring grammatical errors.",
        scores: { grammar: 73, vocabulary: 75, fluency: 75, overall: 74 },
        deltaFromPrevious: 5,
        previousDate: d2,
        mistakes: [
          {
            original: "far stronger",
            correction: "substantially stronger",
            reason: '"Substantially" elevates the formal academic register.',
          },
        ],
        vocabUpgrades: [
          {
            basic: "big / far",
            advanced: "substantial",
            meaning: "Significant in measurable size or academic impact.",
            example: "Daily writing produces substantial gains in exam fluency.",
          },
          {
            basic: "stops / prevents",
            advanced: "mitigates",
            meaning: "Reduces the severity or frequency of an issue.",
            example: "Targeted revision mitigates fossilized grammar mistakes.",
          },
          {
            basic: "use",
            advanced: "utilize",
            meaning: "Deploy a method or tool effectively.",
            example: "High-scoring essays utilize cohesive discourse markers.",
          },
        ],
        reusedWords: ["demonstrate"],
        summaryNote:
          "Excellent academic cohesion! Smooth use of 'Furthermore' and 'demonstrates'.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
      {
        date: today,
        purposeMode: "study",
        rawText:
          "Empirical evidence demonstrates that consistent daily composition plays a pivotal role in academic fluency. Consequently, learners who utilize structured feedback achieve substantial progress across both grammatical precision and lexical range.",
        correctedText:
          "Empirical evidence demonstrates that consistent daily composition plays a pivotal role in academic fluency. Consequently, learners who utilize structured feedback achieve substantial progress across both grammatical precision and lexical range.",
        naturalRewrite:
          "Empirical evidence consistently demonstrates that daily composition plays a pivotal role in cultivating academic fluency. Consequently, learners who utilize structured feedback achieve substantial gains in both grammatical accuracy and lexical sophistication.",
        scores: { grammar: 81, vocabulary: 83, fluency: 80, overall: 81 },
        deltaFromPrevious: 7,
        previousDate: yesterday,
        mistakes: [],
        vocabUpgrades: [
          {
            basic: "progress",
            advanced: "measurable gains",
            meaning: "Clear, observable improvements over a period of study.",
            example: "Students recorded measurable gains in essay coherence.",
          },
          {
            basic: "consistent",
            advanced: "sustained",
            meaning: "Maintained steadily over an extended duration.",
            example: "Sustained practice builds effortless formal syntax.",
          },
          {
            basic: "both",
            advanced: "simultaneously",
            meaning: "Occurring at the same time in parallel.",
            example: "Journaling simultaneously strengthens grammar and vocabulary.",
          },
        ],
        reusedWords: ["demonstrate", "pivotal"],
        summaryNote:
          "Impressive +7 pt jump! Band-8 academic register with seamless reuse of 'demonstrates' and 'pivotal'.",
        analyzedBy: "offline",
        updatedAt: nowIso,
      },
    ];
    return Object.fromEntries(list.map((e) => [e.date, e]));
  }

  // Default: "journal"
  const list: JournalEntry[] = [
    {
      date: d3,
      purposeMode: "journal",
      rawText:
        "today i woke up late becuase it was raining alot outside. i goed to the local tea shop and talked with my freind about learning english. it was a very good morning even though i was tired.",
      correctedText:
        "Today I woke up late because it was raining a lot outside. I went to the local tea shop and talked with my friend about learning English. It was a very good morning even though I was tired.",
      naturalRewrite:
        "Today I slept in a little because it was pouring outside. I stopped by the local tea shop and caught up with my friend about learning English. Even though I felt slightly worn out, it turned out to be a genuinely rewarding morning.",
      scores: { grammar: 60, vocabulary: 65, fluency: 68, overall: 64 },
      deltaFromPrevious: null,
      previousDate: null,
      mistakes: [
        {
          original: "i goed",
          correction: "I went",
          reason: 'Capitalize "I" and use the irregular past tense "went".',
        },
        {
          original: "becuase",
          correction: "because",
          reason: 'Correct spelling is "because".',
        },
        {
          original: "raining alot",
          correction: "raining a lot",
          reason: '"A lot" is always written as two separate words.',
        },
        {
          original: "my freind",
          correction: "my friend",
          reason: 'Correct spelling is "friend" ("i" before "e").',
        },
      ],
      vocabUpgrades: [
        {
          basic: "very good",
          advanced: "rewarding",
          meaning: "Giving deep satisfaction and warmth.",
          example: "Writing a full page over morning tea felt deeply rewarding.",
        },
        {
          basic: "tired",
          advanced: "worn out",
          meaning: "Physically or mentally drained after effort.",
          example: "I felt worn out by evening, yet still kept my streak.",
        },
        {
          basic: "walked / went",
          advanced: "strolled",
          meaning: "Walked at a relaxed, unhurried pace.",
          example: "I strolled to the neighborhood café after the rain cleared.",
        },
      ],
      reusedWords: [],
      summaryNote:
        "Warm first diary page! Keep an eye on past-tense irregular verbs and capitalizing 'I'.",
      analyzedBy: "offline",
      updatedAt: nowIso,
    },
    {
      date: d2,
      purposeMode: "journal",
      rawText:
        "I woke up earlier today and walked to the park before breakfast. The air felt very nice and I listened to a short English podcast. Although I didn't knew every word, I understood the main story and felt happy.",
      correctedText:
        "I woke up earlier today and walked to the park before breakfast. The air felt very nice, and I listened to a short English podcast. Although I didn't know every word, I understood the main story and felt happy.",
      naturalRewrite:
        "I woke up early today and strolled through the park before breakfast. The morning air felt crisp and refreshing while I listened to a short English podcast. Although I didn't know every word, I followed the main story and felt genuinely content.",
      scores: { grammar: 66, vocabulary: 70, fluency: 72, overall: 69 },
      deltaFromPrevious: 5,
      previousDate: d3,
      mistakes: [
        {
          original: "didn't knew",
          correction: "didn't know",
          reason: 'Use the base verb "know" after "didn\'t".',
        },
      ],
      vocabUpgrades: [
        {
          basic: "very nice",
          advanced: "refreshing",
          meaning: "Pleasantly cool, crisp, or energizing.",
          example: "The quiet morning air in the park felt truly refreshing.",
        },
        {
          basic: "happy",
          advanced: "content",
          meaning: "Peacefully satisfied and at ease.",
          example: "I felt quietly content finishing my chapter before work.",
        },
        {
          basic: "walked",
          advanced: "strolled",
          meaning: "Walked slowly for pleasure.",
          example: "I strolled past the bakery while listening to a podcast.",
        },
      ],
      reusedWords: [],
      summaryNote:
        "Clear +5 pt improvement! Clean spelling and great use of 'Although' for a natural complex sentence.",
      analyzedBy: "offline",
      updatedAt: nowIso,
    },
    {
      date: yesterday,
      purposeMode: "journal",
      rawText:
        "Yesterday was a hectic day, yet I still protected twenty quiet minutes in the evening to read and write. I noticed my thoughts are flowing much more smoothly in English, and I felt genuinely content closing my notebook.",
      correctedText:
        "Yesterday was a hectic day, yet I still protected twenty quiet minutes in the evening to read and write. I noticed my thoughts are flowing much more smoothly in English, and I felt genuinely content closing my notebook.",
      naturalRewrite:
        "Despite a hectic schedule yesterday, I carved out twenty quiet minutes in the evening to read and journal. My thoughts are flowing noticeably faster in English, and I felt deeply content closing my notebook for the night.",
      scores: { grammar: 73, vocabulary: 74, fluency: 76, overall: 74 },
      deltaFromPrevious: 5,
      previousDate: d2,
      mistakes: [
        {
          original: "protected twenty quiet minutes",
          correction: "carved out twenty quiet minutes",
          reason: '"Carved out" is a vivid, natural English idiom for making time.',
        },
      ],
      vocabUpgrades: [
        {
          basic: "made time",
          advanced: "carved out",
          meaning: "Deliberately set aside time in a packed schedule.",
          example: "I carved out fifteen minutes every night for English reflection.",
        },
        {
          basic: "flowing smoothly",
          advanced: "effortless",
          meaning: "Happening naturally without hesitation or strain.",
          example: "Describing my morning routine is starting to feel effortless.",
        },
        {
          basic: "thinking back",
          advanced: "reflecting on",
          meaning: "Looking back thoughtfully at recent experiences.",
          example: "Reflecting on earlier entries makes daily growth visible.",
        },
      ],
      reusedWords: ["content"],
      summaryNote:
        "Another +5 pt step up! Natural voice and great reuse of 'content' from your sticky note.",
      analyzedBy: "offline",
      updatedAt: nowIso,
    },
    {
      date: today,
      purposeMode: "journal",
      rawText:
        "This morning I strolled to the neighborhood café and spent half an hour writing without translating in my head. The cool air felt refreshing, and reflecting on earlier pages made this habit feel deeply rewarding.",
      correctedText:
        "This morning I strolled to the neighborhood café and spent half an hour writing without translating in my head. The cool air felt refreshing, and reflecting on earlier pages made this habit feel deeply rewarding.",
      naturalRewrite:
        "This morning I strolled to the neighborhood café and spent a peaceful half-hour writing directly in English without translating. The crisp air felt refreshing, and reflecting on my earlier pages made this daily habit feel truly rewarding.",
      scores: { grammar: 80, vocabulary: 83, fluency: 81, overall: 81 },
      deltaFromPrevious: 7,
      previousDate: yesterday,
      mistakes: [],
      vocabUpgrades: [
        {
          basic: "half an hour",
          advanced: "an unhurried half-hour",
          meaning: "Relaxed, uninterrupted time with no rush.",
          example: "I enjoyed an unhurried half-hour with coffee and my spiral diary.",
        },
        {
          basic: "cool air",
          advanced: "crisp breeze",
          meaning: "Fresh, invigorating cool air.",
          example: "A crisp breeze drifted through the open window as I wrote.",
        },
        {
          basic: "habit",
          advanced: "ritual",
          meaning: "A meaningful daily practice you look forward to.",
          example: "Writing one page every evening has become my favorite ritual.",
        },
      ],
      reusedWords: ["strolled", "refreshing", "rewarding"],
      summaryNote:
        "Bravo! +7 pts vs. Yesterday—spotless grammar and effortless reuse of 'strolled', 'refreshing', and 'rewarding'!",
      analyzedBy: "offline",
      updatedAt: nowIso,
    },
  ];

  return Object.fromEntries(list.map((e) => [e.date, e]));
}

/**
 * Starter Word Bank items so the user can immediately experience Quick Revision flashcards
 * and Word Reuse Bonus detection.
 */
export function createSeedWordBank(purposeMode: PurposeMode): WordBankItem[] {
  const yesterday = addDays(getTodayKey(), -1);
  const twoDaysAgo = addDays(getTodayKey(), -2);

  if (purposeMode === "business") {
    return [
      {
        id: "wb-biz-1",
        term: "resolve",
        basicOrigin: "fix",
        meaning: "Find a lasting, professional solution to an operational issue.",
        example: "Our team will resolve the billing discrepancy before Friday.",
        purposeMode: "business",
        savedDate: twoDaysAgo,
        mastered: false,
        timesReused: 2,
      },
      {
        id: "wb-biz-2",
        term: "expedite",
        basicOrigin: "send soon",
        meaning: "Accelerate delivery or completion of a time-sensitive item.",
        example: "I will expedite the revised proposal for client review today.",
        purposeMode: "business",
        savedDate: yesterday,
        mastered: false,
        timesReused: 1,
      },
      {
        id: "wb-biz-3",
        term: "align on",
        basicOrigin: "talk about",
        meaning: "Reach shared agreement on scope, priorities, or next steps.",
        example: "Let us align on the launch checklist during tomorrow's standup.",
        purposeMode: "business",
        savedDate: yesterday,
        mastered: true,
        timesReused: 1,
      },
    ];
  }

  if (purposeMode === "study") {
    return [
      {
        id: "wb-stu-1",
        term: "demonstrate",
        basicOrigin: "show",
        meaning: "Prove or illustrate clearly using logical evidence or data.",
        example: "Longitudinal studies demonstrate that active writing boosts recall.",
        purposeMode: "study",
        savedDate: twoDaysAgo,
        mastered: false,
        timesReused: 2,
      },
      {
        id: "wb-stu-2",
        term: "pivotal",
        basicOrigin: "important",
        meaning: "Of central and decisive importance to an outcome.",
        example: "Daily composition plays a pivotal role in long-term fluency.",
        purposeMode: "study",
        savedDate: yesterday,
        mastered: false,
        timesReused: 1,
      },
      {
        id: "wb-stu-3",
        term: "substantial",
        basicOrigin: "big",
        meaning: "Considerable in measurable scale or academic significance.",
        example: "Learners achieved substantial gains in grammatical precision.",
        purposeMode: "study",
        savedDate: yesterday,
        mastered: true,
        timesReused: 1,
      },
    ];
  }

  return [
    {
      id: "wb-jrn-1",
      term: "rewarding",
      basicOrigin: "very good",
      meaning: "Giving deep personal satisfaction and a sense of meaning.",
      example: "Writing one full page every evening feels deeply rewarding.",
      purposeMode: "journal",
      savedDate: twoDaysAgo,
      mastered: false,
      timesReused: 1,
    },
    {
      id: "wb-jrn-2",
      term: "strolled",
      basicOrigin: "walked",
      meaning: "Walked at a relaxed, unhurried pace for pleasure.",
      example: "I strolled to the neighborhood café after the rain stopped.",
      purposeMode: "journal",
      savedDate: twoDaysAgo,
      mastered: true,
      timesReused: 1,
    },
    {
      id: "wb-jrn-3",
      term: "refreshing",
      basicOrigin: "very nice",
      meaning: "Pleasantly cool, calm, or energizing.",
      example: "The crisp morning breeze in the park felt truly refreshing.",
      purposeMode: "journal",
      savedDate: yesterday,
      mastered: false,
      timesReused: 1,
    },
  ];
}
