from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from engine.db import execute_query
from routers.auth import require_admin, UserIdentity

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])

class RoleUpdateRequest(BaseModel):
    role: str

class BalanceUpdateRequest(BaseModel):
    amount: float

@router.get("/users")
def list_users():
    """List all user profiles with their roles and balances."""
    query = """
        SELECT p.id, p.email, p.created_at, 
               COALESCE(b.amount, 0.00) as balance,
               ARRAY_AGG(r.name) as roles
        FROM profiles p
        LEFT JOIN balances b ON b.user_id = p.id
        LEFT JOIN user_roles ur ON ur.user_id = p.id
        LEFT JOIN roles r ON r.id = ur.role_id
        GROUP BY p.id, p.email, p.created_at, b.amount
        ORDER BY p.created_at DESC
    """
    rows = execute_query(query, fetch=True)
    users = []
    for r in rows:
        users.append({
            "id": str(r[0]),
            "email": r[1],
            "created_at": r[2].isoformat() if r[2] else None,
            "balance": float(r[3]),
            "roles": [x for x in r[4] if x is not None]
        })
    return {"users": users}

@router.post("/users/{user_id}/role")
def update_user_role(user_id: str, req: RoleUpdateRequest):
    """Change or add a role to a user."""
    # Check if target role exists
    role_data = execute_query("SELECT id FROM roles WHERE name = %s", (req.role.lower(),), fetch_one=True)
    if not role_data:
        raise HTTPException(status_code=400, detail=f"Role '{req.role}' does not exist")
    role_id = role_data[0]

    # Check if user exists
    user_data = execute_query("SELECT id FROM profiles WHERE id = %s", (user_id,), fetch_one=True)
    if not user_data:
        raise HTTPException(status_code=444, detail="User not found")

    # Clear current roles and assign new one
    execute_query("DELETE FROM user_roles WHERE user_id = %s", (user_id,))
    execute_query("INSERT INTO user_roles (user_id, role_id) VALUES (%s, %s)", (user_id, role_id))

    return {"status": "ok", "message": f"User role updated to '{req.role}'"}

@router.post("/users/{user_id}/balance")
def update_user_balance(user_id: str, req: BalanceUpdateRequest):
    """Update user account balance."""
    # Check if user exists
    user_data = execute_query("SELECT id FROM profiles WHERE id = %s", (user_id,), fetch_one=True)
    if not user_data:
        raise HTTPException(status_code=404, detail="User not found")

    # Get existing balance first to calculate the transaction delta
    old_balance_row = execute_query("SELECT amount FROM balances WHERE user_id = %s", (user_id,), fetch_one=True)
    old_balance = float(old_balance_row[0]) if old_balance_row else 0.0
    delta = req.amount - old_balance

    # Update or insert balance
    execute_query("""
        INSERT INTO balances (user_id, amount) VALUES (%s, %s)
        ON CONFLICT (user_id) DO UPDATE SET amount = EXCLUDED.amount, updated_at = NOW()
    """, (user_id, req.amount))

    # Log to transaction history
    execute_query(
        "INSERT INTO balance_transactions (user_id, amount, type, description) VALUES (%s, %s, 'admin_adjustment', %s)",
        (user_id, delta, f"Admin updated balance from ${old_balance:.2f} to ${req.amount:.2f}")
    )

    return {"status": "ok", "balance": req.amount}

@router.get("/history")
def list_history():
    """View all compiled barcode history."""
    import json
    query = """
        SELECT bh.id, bh.state_code, bh.created_at, p.email, bh.fields
        FROM barcode_history bh
        JOIN profiles p ON p.id = bh.user_id
        ORDER BY bh.created_at DESC
    """
    rows = execute_query(query, fetch=True)
    history = []
    for r in rows:
        fields_data = r[4]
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
            "email": r[3],
            "name": name
        })
    return {"history": history}

@router.get("/transactions")
def list_all_transactions():
    """List all balance transactions in the system."""
    query = """
        SELECT bt.id, bt.user_id, p.email, bt.amount, bt.type, bt.description, bt.created_at
        FROM balance_transactions bt
        JOIN profiles p ON p.id = bt.user_id
        ORDER BY bt.created_at DESC
        LIMIT 100
    """
    rows = execute_query(query, fetch=True)
    txs = []
    for r in rows:
        txs.append({
            "id": r[0],
            "user_id": str(r[1]),
            "email": r[2],
            "amount": float(r[3]),
            "type": r[4],
            "description": r[5],
            "created_at": r[6].isoformat() if r[6] else None
        })
    return {"transactions": txs}

