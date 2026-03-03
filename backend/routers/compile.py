"""
Compile Router — POST /api/compile
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode, compile_barcode_png_bytes
from engine.validator import ValidationError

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
    fields: dict[str, str]
    skip_validation: bool = False


@router.post("")
def compile_endpoint(req: CompileRequest):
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

    try:
        result = compile_barcode(
            state_code=req.state.upper(),
            field_data=req.fields,
            config=config,
            skip_validation=req.skip_validation,
        )
    except ValidationError as e:
        raise HTTPException(status_code=422, detail={"errors": e.errors})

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
def download_svg(req: CompileRequest):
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
def download_png(req: CompileRequest):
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
