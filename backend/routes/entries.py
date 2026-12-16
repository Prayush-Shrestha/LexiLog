from __future__ import annotations

from fastapi import APIRouter

from models.schemas import JournalEntry
from services.storage_service import list_entries, upsert_entry

router = APIRouter(prefix="/api/entries", tags=["entries"])


@router.get("", response_model=list[JournalEntry])
def get_entries() -> list[JournalEntry]:
    return list_entries()


@router.post("", response_model=JournalEntry)
def save_entry(entry: JournalEntry) -> JournalEntry:
    return upsert_entry(entry)
