import json
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode
from engine.validator import ValidationError
from engine.db import execute_query
from routers.auth import get_current_user, UserIdentity

router = APIRouter(prefix="/api/compile", tags=["compile"])

COMPILE_COST = 1.00

_loader: ConfigLoader | None = None


def set_loader(loader: ConfigLoader):
    global _loader
    _loader = loader


def get_loader() -> ConfigLoader:
    if _loader is None:
        raise RuntimeError("ConfigLoader not initialized")
    return _loader


class CompileRequest(BaseModel):
    state: str
    fields: dict
    skip_validation: bool = False


@router.post("")
def compile_endpoint(req: CompileRequest, current_user: UserIdentity = Depends(get_current_user)):
    """
    Compile an AAMVA barcode from field data.

    Returns JSON with SVG string, PNG base64, raw AAMVA string, and metadata.
    Non-admin users are charged COMPILE_COST only after a successful compile.
    """
    loader = get_loader()
    config = loader.get(req.state.upper())

    if config is None:
        raise HTTPException(
            status_code=404,
            detail=f"State '{req.state.upper()}' not supported. Available: {loader.state_codes}",
        )

    # Balance check for non-admin users (no deduction yet — charge only on success)
    is_admin = current_user.is_admin()
    if not is_admin:
        balance_row = execute_query("SELECT amount FROM balances WHERE user_id = %s", (current_user.id,), fetch_one=True)
        balance = float(balance_row[0]) if balance_row else 0.0
        if balance < COMPILE_COST:
            raise HTTPException(
                status_code=402,
                detail="Insufficient balance. Each compilation costs $1.00. Please contact an admin to add balance."
            )

    # Compile first; a failed compile (validation or otherwise) must never charge the user.
    try:
        result = compile_barcode(
            state_code=req.state.upper(),
            field_data=req.fields,
            config=config,
            skip_validation=req.skip_validation,
        )
    except ValidationError as e:
        raise HTTPException(status_code=422, detail={"errors": e.errors})

    # Deduct balance only after a successful compile.
    if not is_admin:
        execute_query(
            "UPDATE balances SET amount = amount - %s WHERE user_id = %s",
            (COMPILE_COST, current_user.id),
        )
        execute_query(
            "INSERT INTO balance_transactions (user_id, amount, type, description) VALUES (%s, %s, 'compile_debit', %s)",
            (current_user.id, -COMPILE_COST, f"Barcode compilation for state {req.state.upper()}")
        )

    # Log to compile history
    try:
        execute_query(
            "INSERT INTO barcode_history (user_id, state_code, raw_data, svg_data, fields) VALUES (%s, %s, %s, %s, %s)",
            (current_user.id, result.state_code, result.raw_aamva, result.svg, json.dumps(req.fields))
        )
    except Exception as e:
        print(f"Error logging compile history: {e}")

    return {
        "state_code": result.state_code,
        "state_name": result.state_name,
        "raw_aamva": result.raw_aamva,
        "svg": result.svg,
        "png_base64": result.png_base64,
        "barcode_width": result.barcode_width,
        "barcode_height": result.barcode_height,
    }
