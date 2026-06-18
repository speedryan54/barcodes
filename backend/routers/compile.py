import json
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import Response
from pydantic import BaseModel

from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode, compile_barcode_png_bytes
from engine.validator import ValidationError
from engine.db import execute_query
from routers.auth import get_current_user, UserIdentity

router = APIRouter(prefix="/api/compile", tags=["compile"])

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
    """
    loader = get_loader()
    config = loader.get(req.state.upper())

    if config is None:
        raise HTTPException(
            status_code=404,
            detail=f"State '{req.state.upper()}' not supported. Available: {loader.state_codes}",
        )

    # Balance check for non-admin users
    if not current_user.is_admin():
        balance_row = execute_query("SELECT amount FROM balances WHERE user_id = %s", (current_user.id,), fetch_one=True)
        balance = float(balance_row[0]) if balance_row else 0.0
        if balance < 1.00:
            raise HTTPException(
                status_code=402,
                detail="Insufficient balance. Each compilation costs $1.00. Please contact an admin to add balance."
            )
        # Deduct balance
        execute_query("UPDATE balances SET amount = amount - 1.00 WHERE user_id = %s", (current_user.id,))
        execute_query(
            "INSERT INTO balance_transactions (user_id, amount, type, description) VALUES (%s, -1.00, 'compile_debit', %s)",
            (current_user.id, f"Barcode compilation for state {req.state.upper()}")
        )

    try:
        result = compile_barcode(
            state_code=req.state.upper(),
            field_data=req.fields,
            config=config,
            skip_validation=req.skip_validation,
        )
    except ValidationError as e:
        # Refund on validation error
        if not current_user.is_admin():
            execute_query("UPDATE balances SET amount = amount + 1.00 WHERE user_id = %s", (current_user.id,))
            execute_query(
                "INSERT INTO balance_transactions (user_id, amount, type, description) VALUES (%s, 1.00, 'compile_refund', %s)",
                (current_user.id, f"Refund: validation failed for state {req.state.upper()}")
            )
        raise HTTPException(status_code=422, detail={"errors": e.errors})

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


@router.post("/download/svg")
def download_svg(req: CompileRequest, current_user: UserIdentity = Depends(get_current_user)):
    """Compile and return SVG as a file download."""
    loader = get_loader()
    config = loader.get(req.state.upper())
    if config is None:
        raise HTTPException(status_code=404, detail=f"State not supported: {req.state}")

    try:
        result = compile_barcode(
            state_code=req.state.upper(),
            field_data=req.fields,
            config=config,
            skip_validation=req.skip_validation,
        )
    except ValidationError as e:
        raise HTTPException(status_code=422, detail={"errors": e.errors})

    return Response(
        content=result.svg,
        media_type="image/svg+xml",
        headers={"Content-Disposition": f"attachment; filename=barcode_{req.state.upper()}.svg"},
    )


@router.post("/download/png")
def download_png(req: CompileRequest, current_user: UserIdentity = Depends(get_current_user)):
    """Compile and return PNG as a file download."""
    loader = get_loader()
    config = loader.get(req.state.upper())
    if config is None:
        raise HTTPException(status_code=404, detail=f"State not supported: {req.state}")

    try:
        errors = []
        if not req.skip_validation:
            from engine.validator import validate
            errors = validate(req.fields, config)
        if errors:
            raise ValidationError(errors)
        png_data = compile_barcode_png_bytes(req.fields, config)
    except ValidationError as e:
        raise HTTPException(status_code=422, detail={"errors": e.errors})

    return Response(
        content=png_data,
        media_type="image/png",
        headers={"Content-Disposition": f"attachment; filename=barcode_{req.state.upper()}.png"},
    )

