from __future__ import annotations

import json
import os
from typing import Any, Optional

from models.schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    GrammarMistake,
    PurposeMode,
    ScoreBreakdown,
    VocabUpgrade,
)
from services.offline_analyzer import analyze_offline, detect_reused_words


def _clamp_score(value: Any, fallback: int) -> int:
    try:
        num = int(round(float(value)))
    except (TypeError, ValueError):
        num = fallback
    return max(0, min(100, num))


def _purpose_guidance(mode: PurposeMode) -> str:
    if mode == "business":
        return (
            "Purpose Mode: BUSINESS & WORKPLACE ENGLISH.\n"
            "- Evaluate Grammar, Professional Vocabulary, and Clarity/Tone (fluency).\n"
            '- Upgrade casual verbs ("fix", "talk about", "send soon", "get") into professional terms ("resolve", "address", "expedite", "obtain").\n'
            "- Make naturalRewrite read like a crisp, polite executive update."
        )
    if mode == "study":
        return (
            "Purpose Mode: ACADEMIC & EXAM PREP.\n"
            "- Evaluate Grammar, Academic Vocabulary, and Cohesion/Register (fluency).\n"
            '- Upgrade informal phrasing into formal academic terms ("demonstrate", "substantial", "pivotal", "contend").\n'
            "- Make naturalRewrite read like polished Band-8 academic prose."
        )
    return (
        "Purpose Mode: DAILY LIFE & PERSONAL JOURNAL.\n"
        "- Evaluate Grammar, Expressive Vocabulary, and Natural Flow (fluency).\n"
        '- Upgrade basic adjectives/verbs ("went", "very tired", "very good") into natural expressions ("headed out", "exhausted", "rewarding").\n'
        "- Make naturalRewrite sound warm, natural, and idiomatic while preserving the writer's voice."
    )


def _sanitize_gemini_json(
    raw: dict[str, Any], payload: AnalyzeRequest
) -> AnalyzeResponse:
    scores_raw = raw.get("scores") if isinstance(raw.get("scores"), dict) else {}
    grammar = _clamp_score(scores_raw.get("grammar"), 75)
    vocabulary = _clamp_score(scores_raw.get("vocabulary"), 75)
    fluency = _clamp_score(scores_raw.get("fluency"), 75)
    computed_overall = round(grammar * 0.4 + vocabulary * 0.3 + fluency * 0.3)
    overall = _clamp_score(scores_raw.get("overall"), computed_overall)

    mistakes: list[GrammarMistake] = []
    if isinstance(raw.get("mistakes"), list):
        for item in raw["mistakes"][:8]:
            if (
                isinstance(item, dict)
                and isinstance(item.get("original"), str)
                and isinstance(item.get("correction"), str)
                and item["original"].strip() != item["correction"].strip()
            ):
                reason = (
                    item["reason"].strip()
                    if isinstance(item.get("reason"), str) and item["reason"].strip()
                    else "Use this phrasing for clearer, more accurate English."
                )
                mistakes.append(
                    GrammarMistake(
                        original=item["original"].strip(),
                        correction=item["correction"].strip(),
                        reason=reason,
                    )
                )

    vocab_upgrades: list[VocabUpgrade] = []
    if isinstance(raw.get("vocabUpgrades"), list):
        for item in raw["vocabUpgrades"][:4]:
            if (
                isinstance(item, dict)
                and isinstance(item.get("basic"), str)
                and isinstance(item.get("advanced"), str)
            ):
                adv = item["advanced"].strip()
                vocab_upgrades.append(
                    VocabUpgrade(
                        basic=item["basic"].strip(),
                        advanced=adv,
                        meaning=(
                            item["meaning"].strip()
                            if isinstance(item.get("meaning"), str) and item["meaning"].strip()
                            else "A sharper, more natural expression for this context."
                        ),
                        example=(
                            item["example"].strip()
                            if isinstance(item.get("example"), str) and item["example"].strip()
                            else f'Try using "{adv}" in your next diary page.'
                        ),
                    )
                )

    det_reused = detect_reused_words(payload.rawText, payload.savedWords)
    gem_reused = (
        [w.strip() for w in raw["reusedWords"] if isinstance(w, str) and w.strip()]
        if isinstance(raw.get("reusedWords"), list)
        else []
    )
    merged_reused: dict[str, str] = {}
    for w in [*det_reused, *gem_reused]:
        merged_reused.setdefault(w.lower(), w)

    previous_date = payload.previousEntry.date if payload.previousEntry else None
    delta = (
        round(float(overall - payload.previousEntry.scores.overall), 1)
        if payload.previousEntry is not None
        else None
    )

    corrected_text = (
        raw["correctedText"].strip()
        if isinstance(raw.get("correctedText"), str) and raw["correctedText"].strip()
        else payload.rawText.strip()
    )
    natural_rewrite = (
        raw["naturalRewrite"].strip()
        if isinstance(raw.get("naturalRewrite"), str) and raw["naturalRewrite"].strip()
        else corrected_text
    )
    summary_note = (
        raw["summaryNote"].strip()
        if isinstance(raw.get("summaryNote"), str) and raw["summaryNote"].strip()
        else "Thoughtful page! Keep writing daily to strengthen your natural English."
    )

    return AnalyzeResponse(
        correctedText=corrected_text,
        naturalRewrite=natural_rewrite,
        scores=ScoreBreakdown(
            grammar=grammar,
            vocabulary=vocabulary,
            fluency=fluency,
            overall=overall,
        ),
        deltaFromPrevious=delta,
        previousDate=previous_date,
        mistakes=mistakes,
        vocabUpgrades=vocab_upgrades,
        reusedWords=list(merged_reused.values()),
        summaryNote=summary_note,
        analyzedBy="gemini",
    )


def _is_placeholder_key(key: str) -> bool:
    lowered = key.strip().lower()
    return (
        not lowered
        or lowered in {"your_key_here", "your_api_key_here", "your_gemini_api_key_here"}
        or lowered.startswith("your_")
    )


def analyze_with_gemini_or_fallback(
    payload: AnalyzeRequest,
    header_api_key: Optional[str] = None,
) -> AnalyzeResponse:
    api_key = (header_api_key or "").strip() or os.getenv("GEMINI_API_KEY", "").strip()

    if _is_placeholder_key(api_key):
        return analyze_offline(
            raw_text=payload.rawText,
            purpose_mode=payload.purposeMode,
            previous_entry=payload.previousEntry,
            saved_words=payload.savedWords,
        )

    previous_block = (
        f"Previous saved page ({payload.previousEntry.date}):\n"
        f"Scores: Grammar {payload.previousEntry.scores.grammar}, "
        f"Vocabulary {payload.previousEntry.scores.vocabulary}, "
        f"Fluency {payload.previousEntry.scores.fluency}, "
        f"Overall {payload.previousEntry.scores.overall}.\n"
        f'Text: """{payload.previousEntry.rawText}"""'
        if payload.previousEntry
        else "No previous page available."
    )

    saved_words_block = (
        f"Saved Word Bank terms (detect if reused in today's entry): {', '.join(payload.savedWords)}"
        if payload.savedWords
        else "Word Bank is currently empty."
    )

    prompt = f"""You are a warm, encouraging English teacher reviewing a student's handwritten page in their physical spiral notebook ("LexiLog").

{_purpose_guidance(payload.purposeMode)}

Entry Date: {payload.date}
Student Entry:
\"\"\"{payload.rawText.strip()}\"\"\"

{previous_block}
{saved_words_block}

Return ONLY valid JSON matching this exact schema:
{{
  "correctedText": "Minimally corrected version fixing grammar, spelling, and punctuation.",
  "naturalRewrite": "Polished natural rewrite tailored to the Purpose Mode.",
  "scores": {{
    "grammar": 0-100,
    "vocabulary": 0-100,
    "fluency": 0-100,
    "overall": 0-100
  }},
  "mistakes": [
    {{
      "original": "short erroneous phrase",
      "correction": "corrected phrase",
      "reason": "concise 1-line explanation"
    }}
  ],
  "vocabUpgrades": [
    {{
      "basic": "basic word or phrase from entry",
      "advanced": "upgraded term suited to Purpose Mode",
      "meaning": "short clear meaning",
      "example": "one natural example sentence"
    }}
  ],
  "reusedWords": ["exact saved Word Bank terms reused today"],
  "summaryNote": "1-2 warm encouraging teacher sentences comparing today vs yesterday."
}}"""

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.3,
            ),
        )
        raw_text = response.text
        if not raw_text:
            raise ValueError("Empty response from Gemini.")
        parsed = json.loads(raw_text)
        if not isinstance(parsed, dict):
            raise ValueError("Gemini did not return a JSON object.")
        return _sanitize_gemini_json(parsed, payload)
    except Exception:
        return analyze_offline(
            raw_text=payload.rawText,
            purpose_mode=payload.purposeMode,
            previous_entry=payload.previousEntry,
            saved_words=payload.savedWords,
        )
