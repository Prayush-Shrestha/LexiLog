from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field

PurposeMode = Literal["journal", "business", "study"]
AnalyzedBy = Literal["gemini", "offline"]


class ScoreBreakdown(BaseModel):
    grammar: int = Field(ge=0, le=100)
    vocabulary: int = Field(ge=0, le=100)
    fluency: int = Field(ge=0, le=100)
    overall: int = Field(ge=0, le=100)


class GrammarMistake(BaseModel):
    original: str
    correction: str
    reason: str


class VocabUpgrade(BaseModel):
    basic: str
    advanced: str
    meaning: str
    example: str


class WordBankItem(BaseModel):
    id: str
    term: str
    basicOrigin: str = ""
    meaning: str = ""
    example: str = ""
    purposeMode: PurposeMode = "journal"
    savedDate: str
    mastered: bool = False
    timesReused: int = Field(default=0, ge=0)


class WordBankPatch(BaseModel):
    mastered: Optional[bool] = None
    timesReused: Optional[int] = Field(default=None, ge=0)


class JournalEntry(BaseModel):
    date: str
    purposeMode: PurposeMode = "journal"
    rawText: str
    correctedText: str
    naturalRewrite: str
    scores: ScoreBreakdown
    deltaFromPrevious: Optional[float] = None
    previousDate: Optional[str] = None
    mistakes: list[GrammarMistake] = Field(default_factory=list)
    vocabUpgrades: list[VocabUpgrade] = Field(default_factory=list)
    reusedWords: list[str] = Field(default_factory=list)
    summaryNote: str = ""
    analyzedBy: AnalyzedBy = "offline"
    updatedAt: str


class PreviousEntryContext(BaseModel):
    date: str
    rawText: str
    scores: ScoreBreakdown


class AnalyzeRequest(BaseModel):
    date: str
    rawText: str = Field(min_length=3)
    purposeMode: PurposeMode = "journal"
    previousEntry: Optional[PreviousEntryContext] = None
    savedWords: list[str] = Field(default_factory=list)


class AnalyzeResponse(BaseModel):
    correctedText: str
    naturalRewrite: str
    scores: ScoreBreakdown
    deltaFromPrevious: Optional[float] = None
    previousDate: Optional[str] = None
    mistakes: list[GrammarMistake] = Field(default_factory=list)
    vocabUpgrades: list[VocabUpgrade] = Field(default_factory=list)
    reusedWords: list[str] = Field(default_factory=list)
    summaryNote: str = ""
    analyzedBy: AnalyzedBy = "offline"
