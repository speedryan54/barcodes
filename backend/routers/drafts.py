import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from engine.db import execute_query
from routers.auth import get_current_user, UserIdentity

router = APIRouter(prefix="/api/drafts", tags=["drafts"])

class DraftRequest(BaseModel):
    state_code: str
    fields: dict

@router.post("")
def save_draft(req: DraftRequest, current_user: UserIdentity = Depends(get_current_user)):
    """Save or update a draft for a specific state form."""
    state_code = req.state_code.upper()
    fields_json = json.dumps(req.fields)
    
    query = """
        INSERT INTO drafts (user_id, state_code, fields, updated_at)
        VALUES (%s, %s, %s, NOW())
        ON CONFLICT (user_id, state_code) 
        DO UPDATE SET fields = EXCLUDED.fields, updated_at = NOW()
    """
    try:
        execute_query(query, (current_user.id, state_code, fields_json))
        return {"status": "ok", "message": "Draft saved successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/{state_code}")
def get_draft(state_code: str, current_user: UserIdentity = Depends(get_current_user)):
    """Get the saved draft for a specific state."""
    state_code = state_code.upper()
    row = execute_query(
        "SELECT fields FROM drafts WHERE user_id = %s AND state_code = %s",
        (current_user.id, state_code),
        fetch_one=True
    )
    if not row:
        raise HTTPException(status_code=404, detail="Draft not found")
        
    # row[0] might be returned as a parsed dict or a raw json string depending on driver/pg config
    fields = row[0]
    if isinstance(fields, str):
        fields = json.loads(fields)
        
    return {"state_code": state_code, "fields": fields}

@router.get("")
def list_drafts(current_user: UserIdentity = Depends(get_current_user)):
    """List all saved drafts for the current user."""
    rows = execute_query(
        "SELECT state_code, updated_at FROM drafts WHERE user_id = %s ORDER BY updated_at DESC",
        (current_user.id,),
        fetch=True
    )
    drafts = []
    if rows:
        for r in rows:
            drafts.append({
                "state_code": r[0],
                "updated_at": r[1].isoformat() if r[1] else None
            })
    return {"drafts": drafts}
