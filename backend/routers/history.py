import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from engine.db import execute_query
from engine.compiler import compile_barcode_png_bytes
from engine.config_loader import ConfigLoader
from routers.auth import get_current_user, UserIdentity

router = APIRouter(prefix="/api/history", tags=["history"])

_loader: ConfigLoader | None = None

def set_loader(loader: ConfigLoader):
    global _loader
    _loader = loader

def get_loader() -> ConfigLoader:
    if _loader is None:
        raise RuntimeError("ConfigLoader not initialized in history router")
    return _loader

@router.get("")
def get_user_history(current_user: UserIdentity = Depends(get_current_user)):
    """List compiled barcode history for the current authenticated user."""
    rows = execute_query(
        """
        SELECT id, state_code, created_at, fields FROM barcode_history 
        WHERE user_id = %s 
        ORDER BY created_at DESC
        """,
        (current_user.id,),
        fetch=True
    )
    history = []
    if rows:
        for r in rows:
            fields_data = r[3]
            name = "Unnamed"
            if fields_data:
                if isinstance(fields_data, str):
                    try:
                        fields_data = json.loads(fields_data)
                    except Exception:
                        fields_data = {}
                first = fields_data.get("DAC") or fields_data.get("DCT") or ""
                last = fields_data.get("DCS") or fields_data.get("DAB") or ""
                name = f"{first} {last}".strip() or "Unnamed"

            history.append({
                "id": r[0],
                "state_code": r[1],
                "created_at": r[2].isoformat() if r[2] else None,
                "name": name
            })
    return {"history": history}

@router.get("/{history_id}/download/svg")
def download_svg_history(history_id: int, current_user: UserIdentity = Depends(get_current_user)):
    """Download SVG from a previous compilation for free."""
    row = execute_query(
        "SELECT user_id, state_code, svg_data FROM barcode_history WHERE id = %s",
        (history_id,),
        fetch_one=True
    )
    if not row:
        raise HTTPException(status_code=404, detail="Barcode record not found")
        
    owner_id, state_code, svg_data = row
    if owner_id != current_user.id and not current_user.is_admin():
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this barcode record")

    if not svg_data:
        raise HTTPException(status_code=404, detail="SVG data not found for this record")

    return Response(
        content=svg_data,
        media_type="image/svg+xml",
        headers={"Content-Disposition": f"attachment; filename=barcode_{state_code.upper()}_{history_id}.svg"},
    )

@router.get("/{history_id}/download/png")
def download_png_history(history_id: int, current_user: UserIdentity = Depends(get_current_user)):
    """Download PNG from a previous compilation for free by reconstructing it."""
    row = execute_query(
        "SELECT user_id, state_code, fields FROM barcode_history WHERE id = %s",
        (history_id,),
        fetch_one=True
    )
    if not row:
        raise HTTPException(status_code=404, detail="Barcode record not found")
        
    owner_id, state_code, fields_data = row
    if owner_id != current_user.id and not current_user.is_admin():
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this barcode record")

    if not fields_data:
        raise HTTPException(status_code=404, detail="Form fields data not found for this record")

    if isinstance(fields_data, str):
        fields_data = json.loads(fields_data)

    # Reconstruct the PNG bytes
    loader = get_loader()
    config = loader.get(state_code.upper())
    if config is None:
        raise HTTPException(status_code=404, detail=f"State configuration not found: {state_code}")

    try:
        png_data = compile_barcode_png_bytes(fields_data, config)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recompilation error: {str(e)}")

    return Response(
        content=png_data,
        media_type="image/png",
        headers={"Content-Disposition": f"attachment; filename=barcode_{state_code.upper()}_{history_id}.png"},
    )
