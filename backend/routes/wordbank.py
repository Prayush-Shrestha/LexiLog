from __future__ import annotations

from fastapi import APIRouter, HTTPException

from models.schemas import WordBankItem, WordBankPatch
from services.storage_service import (
    delete_word,
    list_wordbank,
    patch_word,
    upsert_word,
)

router = APIRouter(prefix="/api/wordbank", tags=["wordbank"])


@router.get("", response_model=list[WordBankItem])
def get_wordbank() -> list[WordBankItem]:
    return list_wordbank()


@router.post("", response_model=WordBankItem)
def add_word(item: WordBankItem) -> WordBankItem:
    return upsert_word(item)


@router.patch("/{item_id}", response_model=WordBankItem)
def update_word(item_id: str, patch: WordBankPatch) -> WordBankItem:
    updated = patch_word(item_id, patch)
    if updated is None:
        raise HTTPException(status_code=404, detail="Word Bank item not found.")
    return updated


@router.delete("/{item_id}")
def remove_word(item_id: str) -> dict[str, bool]:
    deleted = delete_word(item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Word Bank item not found.")
    return {"deleted": True}
