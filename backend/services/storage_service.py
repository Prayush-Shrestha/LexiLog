from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Optional

from models.schemas import (
    GrammarMistake,
    JournalEntry,
    ScoreBreakdown,
    VocabUpgrade,
    WordBankItem,
    WordBankPatch,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DB_PATH = DATA_DIR / "lexilog.db"


def _get_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS journal_entries (
                date TEXT PRIMARY KEY,
                purpose_mode TEXT NOT NULL,
                raw_text TEXT NOT NULL,
                corrected_text TEXT NOT NULL,
                natural_rewrite TEXT NOT NULL,
                scores_json TEXT NOT NULL,
                delta_from_previous REAL,
                previous_date TEXT,
                mistakes_json TEXT NOT NULL,
                vocab_upgrades_json TEXT NOT NULL,
                reused_words_json TEXT NOT NULL,
                summary_note TEXT NOT NULL,
                analyzed_by TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS word_bank (
                id TEXT PRIMARY KEY,
                term TEXT NOT NULL UNIQUE,
                basic_origin TEXT NOT NULL,
                meaning TEXT NOT NULL,
                example TEXT NOT NULL,
                purpose_mode TEXT NOT NULL,
                saved_date TEXT NOT NULL,
                mastered INTEGER NOT NULL DEFAULT 0,
                times_reused INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        conn.commit()


def list_entries() -> list[JournalEntry]:
    init_db()
    with _get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM journal_entries ORDER BY date DESC"
        ).fetchall()

    results: list[JournalEntry] = []
    for row in rows:
        results.append(
            JournalEntry(
                date=row["date"],
                purposeMode=row["purpose_mode"],
                rawText=row["raw_text"],
                correctedText=row["corrected_text"],
                naturalRewrite=row["natural_rewrite"],
                scores=ScoreBreakdown(**json.loads(row["scores_json"])),
                deltaFromPrevious=row["delta_from_previous"],
                previousDate=row["previous_date"],
                mistakes=[GrammarMistake(**m) for m in json.loads(row["mistakes_json"])],
                vocabUpgrades=[VocabUpgrade(**v) for v in json.loads(row["vocab_upgrades_json"])],
                reusedWords=json.loads(row["reused_words_json"]),
                summaryNote=row["summary_note"],
                analyzedBy=row["analyzed_by"],
                updatedAt=row["updated_at"],
            )
        )
    return results


def upsert_entry(entry: JournalEntry) -> JournalEntry:
    init_db()
    with _get_connection() as conn:
        conn.execute(
            """
            INSERT INTO journal_entries (
                date, purpose_mode, raw_text, corrected_text, natural_rewrite,
                scores_json, delta_from_previous, previous_date,
                mistakes_json, vocab_upgrades_json, reused_words_json,
                summary_note, analyzed_by, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(date) DO UPDATE SET
                purpose_mode = excluded.purpose_mode,
                raw_text = excluded.raw_text,
                corrected_text = excluded.corrected_text,
                natural_rewrite = excluded.natural_rewrite,
                scores_json = excluded.scores_json,
                delta_from_previous = excluded.delta_from_previous,
                previous_date = excluded.previous_date,
                mistakes_json = excluded.mistakes_json,
                vocab_upgrades_json = excluded.vocab_upgrades_json,
                reused_words_json = excluded.reused_words_json,
                summary_note = excluded.summary_note,
                analyzed_by = excluded.analyzed_by,
                updated_at = excluded.updated_at
            """,
            (
                entry.date,
                entry.purposeMode,
                entry.rawText,
                entry.correctedText,
                entry.naturalRewrite,
                json.dumps(entry.scores.model_dump()),
                entry.deltaFromPrevious,
                entry.previousDate,
                json.dumps([m.model_dump() for m in entry.mistakes]),
                json.dumps([v.model_dump() for v in entry.vocabUpgrades]),
                json.dumps(entry.reusedWords),
                entry.summaryNote,
                entry.analyzedBy,
                entry.updatedAt,
            ),
        )
        conn.commit()
    return entry


def list_wordbank() -> list[WordBankItem]:
    init_db()
    with _get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM word_bank ORDER BY rowid DESC"
        ).fetchall()

    return [
        WordBankItem(
            id=row["id"],
            term=row["term"],
            basicOrigin=row["basic_origin"],
            meaning=row["meaning"],
            example=row["example"],
            purposeMode=row["purpose_mode"],
            savedDate=row["saved_date"],
            mastered=bool(row["mastered"]),
            timesReused=int(row["times_reused"]),
        )
        for row in rows
    ]


def upsert_word(item: WordBankItem) -> WordBankItem:
    init_db()
    with _get_connection() as conn:
        conn.execute(
            """
            INSERT INTO word_bank (
                id, term, basic_origin, meaning, example,
                purpose_mode, saved_date, mastered, times_reused
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(term) DO UPDATE SET
                basic_origin = excluded.basic_origin,
                meaning = excluded.meaning,
                example = excluded.example,
                purpose_mode = excluded.purpose_mode,
                mastered = excluded.mastered,
                times_reused = excluded.times_reused
            """,
            (
                item.id,
                item.term,
                item.basicOrigin,
                item.meaning,
                item.example,
                item.purposeMode,
                item.savedDate,
                1 if item.mastered else 0,
                item.timesReused,
            ),
        )
        conn.commit()
    return item


def patch_word(item_id: str, patch: WordBankPatch) -> Optional[WordBankItem]:
    init_db()
    with _get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM word_bank WHERE id = ?", (item_id,)
        ).fetchone()
        if row is None:
            return None

        next_mastered = (
            1 if patch.mastered else 0
            if patch.mastered is not None
            else int(row["mastered"])
        )
        next_reused = (
            patch.timesReused
            if patch.timesReused is not None
            else int(row["times_reused"])
        )

        conn.execute(
            "UPDATE word_bank SET mastered = ?, times_reused = ? WHERE id = ?",
            (next_mastered, next_reused, item_id),
        )
        conn.commit()

        return WordBankItem(
            id=row["id"],
            term=row["term"],
            basicOrigin=row["basic_origin"],
            meaning=row["meaning"],
            example=row["example"],
            purposeMode=row["purpose_mode"],
            savedDate=row["saved_date"],
            mastered=bool(next_mastered),
            timesReused=next_reused,
        )


def delete_word(item_id: str) -> bool:
    init_db()
    with _get_connection() as conn:
        cur = conn.execute("DELETE FROM word_bank WHERE id = ?", (item_id,))
        conn.commit()
        return cur.rowcount > 0
