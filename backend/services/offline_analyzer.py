from __future__ import annotations

import re
from typing import Callable, Optional, Union

from models.schemas import (
    AnalyzeResponse,
    GrammarMistake,
    PreviousEntryContext,
    PurposeMode,
    ScoreBreakdown,
    VocabUpgrade,
)

ReplacementType = Union[str, Callable[[re.Match[str]], str]]

GRAMMAR_RULES: list[tuple[re.Pattern[str], ReplacementType, str]] = [
    (re.compile(r"\bi\b(?!['’])"), "I", 'Always capitalize the pronoun "I" in English.'),
    (re.compile(r"\bi['’]m\b"), "I'm", 'Capitalize "I" in the contraction "I\'m".'),
    (re.compile(r"\bi['’]ve\b"), "I've", 'Capitalize "I" in the contraction "I\'ve".'),
    (re.compile(r"\bi['’]ll\b"), "I'll", 'Capitalize "I" in the contraction "I\'ll".'),
    (re.compile(r"\bim\b", re.IGNORECASE), "I'm", 'Use the apostrophe and capital letter in "I\'m".'),
    (re.compile(r"\bdont\b", re.IGNORECASE), lambda m: "Don't" if m.group(0)[0].isupper() else "don't", 'Add the missing apostrophe in "don\'t".'),
    (re.compile(r"\bcant\b", re.IGNORECASE), lambda m: "Can't" if m.group(0)[0].isupper() else "can't", 'Add the missing apostrophe in "can\'t".'),
    (re.compile(r"\bwont\b", re.IGNORECASE), lambda m: "Won't" if m.group(0)[0].isupper() else "won't", 'Add the missing apostrophe in "won\'t".'),
    (re.compile(r"\bdidnt\b", re.IGNORECASE), lambda m: "Didn't" if m.group(0)[0].isupper() else "didn't", 'Add the missing apostrophe in "didn\'t".'),
    (re.compile(r"\bgoed\b", re.IGNORECASE), "went", '"Go" is irregular; use past tense "went".'),
    (re.compile(r"\beated\b", re.IGNORECASE), "ate", '"Eat" is irregular; use past tense "ate".'),
    (re.compile(r"\bbuyed\b", re.IGNORECASE), "bought", '"Buy" is irregular; use past tense "bought".'),
    (re.compile(r"\bwrited\b", re.IGNORECASE), "wrote", '"Write" is irregular; use past tense "wrote".'),
    (re.compile(r"\bthinked\b", re.IGNORECASE), "thought", '"Think" is irregular; use past tense "thought".'),
    (re.compile(r"\bdidn['’]t\s+went\b", re.IGNORECASE), "didn't go", 'Use the base verb "go" after "didn\'t".'),
    (re.compile(r"\bdidn['’]t\s+knew\b", re.IGNORECASE), "didn't know", 'Use the base verb "know" after "didn\'t".'),
    (re.compile(r"\bdidn['’]t\s+saw\b", re.IGNORECASE), "didn't see", 'Use the base verb "see" after "didn\'t".'),
    (re.compile(r"\bI\s+am\s+agree\b", re.IGNORECASE), "I agree", '"Agree" is a main verb—omit "am" and write "I agree".'),
    (re.compile(r"\bmore\s+better\b", re.IGNORECASE), "much better", 'Avoid double comparatives; use "much better" instead.'),
    (re.compile(r"\b(he|she|it)\s+don['’]t\b", re.IGNORECASE), lambda m: f"{m.group(1)} doesn't", 'Third-person singular subjects take "doesn\'t".'),
    (re.compile(r"\b(he|she)\s+go\b", re.IGNORECASE), lambda m: f"{m.group(1)} goes", 'Third-person singular present tense takes "goes".'),
    (re.compile(r"\bthere\s+is\s+many\b", re.IGNORECASE), "there are many", 'Use plural "there are" before countable plural nouns.'),
    (re.compile(r"\bpeoples\b", re.IGNORECASE), "people", '"People" is already plural; remove the extra "s".'),
    (re.compile(r"\binformations\b", re.IGNORECASE), "information", '"Information" is uncountable and takes no plural "s".'),
    (re.compile(r"\badvices\b", re.IGNORECASE), "advice", '"Advice" is uncountable; use "advice" or "pieces of advice".'),
    (re.compile(r"\balot\b", re.IGNORECASE), "a lot", '"A lot" is always written as two separate words.'),
    (re.compile(r"\bbecuase\b|\bbecouse\b", re.IGNORECASE), "because", 'Correct spelling is "because".'),
    (re.compile(r"\btommorow\b|\btomorow\b", re.IGNORECASE), "tomorrow", 'Correct spelling is "tomorrow".'),
    (re.compile(r"\bfreind\b", re.IGNORECASE), "friend", 'Correct spelling is "friend" ("i" before "e").'),
    (re.compile(r"\brecieve\b", re.IGNORECASE), "receive", 'Correct spelling is "receive".'),
    (re.compile(r"\bdefinately\b", re.IGNORECASE), "definitely", 'Correct spelling is "definitely".'),
    (re.compile(r"\bintresting\b", re.IGNORECASE), "interesting", 'Correct spelling is "interesting".'),
    (re.compile(r"\buntill\b", re.IGNORECASE), "until", 'Correct spelling is "until" (single "l").'),
    (
        re.compile(
            r"\ba\s+(apple|hour|idea|umbrella|interesting|exciting|amazing|evening|afternoon|office|exam|update|email|issue|essay)\b",
            re.IGNORECASE,
        ),
        lambda m: f"an {m.group(1)}",
        'Use the article "an" before words beginning with a vowel sound.',
    ),
]

VOCAB_BANKS: dict[PurposeMode, list[tuple[re.Pattern[str], VocabUpgrade]]] = {
    "journal": [
        (re.compile(r"\bvery\s+good\b", re.I), VocabUpgrade(basic="very good", advanced="rewarding", meaning="Giving deep satisfaction and warmth.", example="Spending an hour journaling turned out to be deeply rewarding.")),
        (re.compile(r"\bvery\s+tired\b", re.I), VocabUpgrade(basic="very tired", advanced="exhausted", meaning="Completely drained of energy.", example="By evening I felt exhausted, yet proud of keeping my streak.")),
        (re.compile(r"\bvery\s+nice\b", re.I), VocabUpgrade(basic="very nice", advanced="refreshing", meaning="Pleasantly calm, crisp, or energizing.", example="The cool breeze on my morning walk felt truly refreshing.")),
        (re.compile(r"\bwent\b", re.I), VocabUpgrade(basic="went", advanced="headed out", meaning="Left casually to go somewhere.", example="After lunch I headed out to the quiet café down the street.")),
        (re.compile(r"\bwalked\b", re.I), VocabUpgrade(basic="walked", advanced="strolled", meaning="Walked at a relaxed, unhurried pace.", example="I strolled through the park to clear my head.")),
        (re.compile(r"\bhappy\b", re.I), VocabUpgrade(basic="happy", advanced="content", meaning="Peacefully satisfied with the moment.", example="I felt quietly content closing my notebook before bed.")),
        (re.compile(r"\bbusy\b", re.I), VocabUpgrade(basic="busy", advanced="hectic", meaning="Packed with nonstop activity.", example="Despite a hectic morning, I carved out fifteen minutes to write.")),
        (re.compile(r"\bgood\b", re.I), VocabUpgrade(basic="good", advanced="fulfilling", meaning="Making you feel genuinely accomplished.", example="We shared a fulfilling conversation over evening tea.")),
    ],
    "business": [
        (re.compile(r"\bfix(ed|ing)?\b", re.I), VocabUpgrade(basic="fix", advanced="resolve", meaning="Close out an issue cleanly and permanently.", example="Our team will resolve the billing discrepancy before Friday.")),
        (re.compile(r"\btalk(ed|ing)?\s+about\b", re.I), VocabUpgrade(basic="talk about", advanced="address", meaning="Discuss a topic directly in a workplace setting.", example="Let us address the Q3 timeline risks during tomorrow's standup.")),
        (re.compile(r"\bsend\s+soon\b", re.I), VocabUpgrade(basic="send soon", advanced="expedite", meaning="Accelerate delivery of a time-sensitive item.", example="I will expedite the revised proposal for client review today.")),
        (re.compile(r"\bget\b", re.I), VocabUpgrade(basic="get", advanced="obtain", meaning="Secure formal approval, data, or sign-off.", example="We need to obtain final sign-off from legal before launch.")),
        (re.compile(r"\bcheck(ed|ing)?\b", re.I), VocabUpgrade(basic="check", advanced="review", meaning="Examine carefully for accuracy and alignment.", example="Please review the attached sprint metrics prior to our call.")),
        (re.compile(r"\bproblem(s)?\b", re.I), VocabUpgrade(basic="problem", advanced="bottleneck", meaning="A congestion point slowing down a workflow.", example="We removed the onboarding bottleneck ahead of the Q4 demo.")),
        (re.compile(r"\bhelp(ed|ing)?\b", re.I), VocabUpgrade(basic="help", advanced="facilitate", meaning="Make a workflow or collaboration smoother.", example="Clearer documentation will facilitate faster cross-team handoffs.")),
    ],
    "study": [
        (re.compile(r"\bshow(s|ed)?\b", re.I), VocabUpgrade(basic="show", advanced="demonstrate", meaning="Prove clearly using logical evidence or research.", example="Longitudinal studies demonstrate a strong link between writing and recall.")),
        (re.compile(r"\bbig\b", re.I), VocabUpgrade(basic="big", advanced="substantial", meaning="Considerable in measurable scale or academic impact.", example="Daily composition yields substantial gains in precision.")),
        (re.compile(r"\bimportant\b", re.I), VocabUpgrade(basic="important", advanced="pivotal", meaning="Of central, decisive importance to an outcome.", example="Early literacy plays a pivotal role in educational equity.")),
        (re.compile(r"\bthink\b", re.I), VocabUpgrade(basic="think", advanced="contend", meaning="Assert a reasoned position in an academic argument.", example="Several researchers contend that active recall outperforms rereading.")),
        (re.compile(r"\buse(d|s)?\b", re.I), VocabUpgrade(basic="use", advanced="utilize", meaning="Apply a method or framework effectively.", example="High-scoring essays utilize cohesive discourse markers.")),
        (re.compile(r"\bgood\b", re.I), VocabUpgrade(basic="good", advanced="beneficial", meaning="Producing measurable positive advantages.", example="Structured peer feedback is highly beneficial for clarity.")),
        (re.compile(r"\bhard\b", re.I), VocabUpgrade(basic="hard", advanced="complex", meaning="Involving interconnected factors requiring analysis.", example="Climate adaptation remains a complex policy challenge.")),
    ],
}

FALLBACK_VOCAB: dict[PurposeMode, list[VocabUpgrade]] = {
    "journal": [
        VocabUpgrade(basic="also / and then", advanced="gradually", meaning="Happening step by step in a calm way.", example="I gradually noticed my thoughts flowing faster in English."),
        VocabUpgrade(basic="thought about", advanced="reflected on", meaning="Looked back thoughtfully at an experience.", example="I reflected on how much steadier my habits have become."),
        VocabUpgrade(basic="made time", advanced="carved out", meaning="Deliberately set aside time in a busy day.", example="I carved out twenty quiet minutes before bed to write."),
    ],
    "business": [
        VocabUpgrade(basic="talk about", advanced="align on", meaning="Reach shared agreement on scope or priorities.", example="Let us align on the launch checklist before notifying stakeholders."),
        VocabUpgrade(basic="send soon", advanced="expedite", meaning="Accelerate delivery of a time-sensitive task.", example="We will expedite the client onboarding deck by 3 p.m."),
        VocabUpgrade(basic="fix", advanced="resolve", meaning="Close out an issue cleanly and permanently.", example="Engineering is working to resolve the latency spike today."),
    ],
    "study": [
        VocabUpgrade(basic="but", advanced="nevertheless", meaning="Introduces a formal academic contrast.", example="The sample was modest; nevertheless, the findings remain compelling."),
        VocabUpgrade(basic="because of", advanced="consequently", meaning="Signals a direct logical result in formal prose.", example="Funding increased; consequently, laboratory output doubled."),
        VocabUpgrade(basic="a lot of", advanced="compelling", meaning="Strongly supported by persuasive evidence.", example="The author presents compelling evidence for early intervention."),
    ],
}

DISCOURSE_MARKERS = [
    "however", "although", "meanwhile", "moreover", "therefore",
    "nevertheless", "consequently", "furthermore", "eventually",
    "gradually", "despite", "whereas", "specifically", "resolve",
    "demonstrate", "substantial", "pivotal", "align",
]


def _clamp(value: float) -> int:
    return max(38, min(98, round(value)))


def detect_reused_words(text: str, saved_words: list[str]) -> list[str]:
    if not saved_words or not text.strip():
        return []
    lower = text.lower()
    found: list[str] = []
    seen: set[str] = set()

    for raw_term in saved_words:
        term = raw_term.strip()
        if not term:
            continue
        norm = term.lower()
        if norm in seen:
            continue
        escaped = re.escape(norm)
        stem = re.escape(norm[:-1]) if len(norm) >= 5 and norm.endswith("e") else escaped
        exact_rx = re.compile(rf"\b{escaped}(s|es|ed|d|ing)?\b", re.IGNORECASE)
        stem_rx = re.compile(rf"\b{stem}(e|es|ed|ing)?\b", re.IGNORECASE)
        if exact_rx.search(lower) or (stem != escaped and stem_rx.search(lower)):
            seen.add(norm)
            found.append(term)
    return found


def _build_natural_rewrite(
    corrected: str, purpose_mode: PurposeMode, upgrades: list[VocabUpgrade]
) -> str:
    rewritten = corrected
    applied = 0
    for upg in upgrades:
        if applied >= 2:
            break
        rx = re.compile(rf"\b{re.escape(upg.basic)}\b", re.IGNORECASE)
        if rx.search(rewritten):
            rewritten = rx.sub(upg.advanced, rewritten, count=1)
            applied += 1

    if purpose_mode == "business":
        rewritten = re.sub(r"\bI think\b", "I recommend", rewritten, flags=re.I)
        rewritten = re.sub(r"\bvery soon\b", "at the earliest opportunity", rewritten, flags=re.I)
    elif purpose_mode == "study":
        rewritten = re.sub(r"\bI think\b", "It can be argued that", rewritten, flags=re.I)
        rewritten = re.sub(r"\ba lot of\b", "a considerable number of", rewritten, flags=re.I)
    return rewritten


def analyze_offline(
    raw_text: str,
    purpose_mode: PurposeMode = "journal",
    previous_entry: Optional[PreviousEntryContext] = None,
    saved_words: Optional[list[str]] = None,
) -> AnalyzeResponse:
    text = raw_text.strip()
    corrected = text
    mistakes: list[GrammarMistake] = []
    seen: set[str] = set()

    def add_mistake(original: str, correction: str, reason: str) -> None:
        key = f"{original.lower()}->{correction.lower()}"
        if original == correction or key in seen:
            return
        seen.add(key)
        mistakes.append(GrammarMistake(original=original, correction=correction, reason=reason))

    # 1. Apply deterministic grammar, spelling, and punctuation rules
    for pattern, repl, reason in GRAMMAR_RULES:
        def _sub(match: re.Match[str], _repl: ReplacementType = repl, _reason: str = reason) -> str:
            orig = match.group(0)
            fixed = _repl(match) if callable(_repl) else _repl
            if orig != fixed:
                add_mistake(orig, fixed, _reason)
            return fixed
        corrected = pattern.sub(_sub, corrected)

    # 2. Capitalize sentence starts
    def _cap_sentence(match: re.Match[str]) -> str:
        prefix, first, rest = match.group(1), match.group(2), match.group(3)
        orig = f"{first}{rest}"
        fixed = f"{first.upper()}{rest}"
        add_mistake(orig, fixed, "Capitalize the first word of every sentence.")
        return f"{prefix}{fixed}"

    corrected = re.sub(r"(^|[.!?]\s+)([a-z])([a-zA-Z']*)", _cap_sentence, corrected)

    # 3. Closing punctuation
    if corrected and not re.search(r"[.!?]$", corrected):
        last_word = corrected.split()[-1]
        corrected = f"{corrected}."
        add_mistake(last_word, f"{last_word}.", "End your closing sentence with proper punctuation.")

    corrected = re.sub(r"[ \t]{2,}", " ", corrected)

    # 4. Word Bank reuse detection
    reused_words = detect_reused_words(text, saved_words or [])

    # 5. Scoring
    words = [w for w in re.sub(r"[^a-z'\s-]", " ", text.lower()).split() if w]
    word_count = len(words)
    sentences = [s.strip() for s in re.split(r"[.!?]+", text) if s.strip()]
    sentence_count = max(len(sentences), 1)
    ttr = len(set(words)) / word_count if word_count else 0.0
    avg_word_len = sum(len(w) for w in words) / word_count if word_count else 0.0
    avg_sent_len = word_count / sentence_count
    marker_hits = sum(1 for m in DISCOURSE_MARKERS if re.search(rf"\b{m}\b", text, re.I))

    reuse_bonus = min(len(reused_words) * 3, 6)
    mistake_density = len(mistakes) / max(word_count / 25.0, 1.0)
    length_bonus = 3 if word_count >= 35 else (1 if word_count >= 18 else -4)

    grammar = _clamp(90 - len(mistakes) * 4.5 - mistake_density * 2 + length_bonus)
    vocabulary = _clamp(
        32
        + min(ttr, 0.85) * 44
        + min(max(avg_word_len - 3.2, 0.0), 2.5) * 10
        + min(marker_hits * 4, 12)
        + min(word_count * 0.24, 14)
        + reuse_bonus
    )
    fluency = _clamp(
        53
        + max(0.0, 22 - abs(avg_sent_len - 15) * 1.1)
        + (13 if sentence_count >= 3 else (7 if sentence_count == 2 else 2))
        + min(marker_hits * 3.5, 10)
        - len(mistakes) * 1.5
    )
    overall = _clamp(grammar * 0.4 + vocabulary * 0.3 + fluency * 0.3)
    scores = ScoreBreakdown(grammar=grammar, vocabulary=vocabulary, fluency=fluency, overall=overall)

    # 6. Pick 3–4 purpose-tailored vocabulary upgrades
    upgrades: list[VocabUpgrade] = []
    for pattern, item in VOCAB_BANKS[purpose_mode]:
        if len(upgrades) >= 4:
            break
        if pattern.search(text):
            upgrades.append(item)
    for fb in FALLBACK_VOCAB[purpose_mode]:
        if len(upgrades) >= 3:
            break
        if not any(u.advanced.lower() == fb.advanced.lower() for u in upgrades):
            upgrades.append(fb)

    natural_rewrite = _build_natural_rewrite(corrected, purpose_mode, upgrades)

    previous_date = previous_entry.date if previous_entry else None
    delta = (
        round(float(overall - previous_entry.scores.overall), 1)
        if previous_entry is not None
        else None
    )

    mode_tip = (
        "Keep using crisp, action-oriented verbs for executive clarity."
        if purpose_mode == "business"
        else (
            "Strong analytical focus—keep linking arguments with formal transitions."
            if purpose_mode == "study"
            else "Warm, authentic voice—your everyday storytelling is getting smoother."
        )
    )

    if reused_words:
        summary_note = f"Fantastic work reusing {len(reused_words)} saved word(s) ({', '.join(reused_words)})! {mode_tip}"
    elif not mistakes:
        summary_note = f"Clean mechanics with zero red-pen errors! {mode_tip}"
    else:
        plural = "" if len(mistakes) == 1 else "es"
        summary_note = f"Solid page! Review the {len(mistakes)} red-ink fix{plural} and pin a sticky-note word for tomorrow. {mode_tip}"

    return AnalyzeResponse(
        correctedText=corrected,
        naturalRewrite=natural_rewrite,
        scores=scores,
        deltaFromPrevious=delta,
        previousDate=previous_date,
        mistakes=mistakes[:6],
        vocabUpgrades=upgrades,
        reusedWords=reused_words,
        summaryNote=summary_note,
        analyzedBy="offline",
    )
