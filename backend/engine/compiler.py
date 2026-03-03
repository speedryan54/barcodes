"""
Unified AAMVA Barcode Compiler

Single entry point that orchestrates:
  validate → build AAMVA string → encode PDF417 → render SVG/PNG
"""

from dataclasses import dataclass
from typing import Any

from .aamva_builder import build_aamva_string
from .validator import validate, ValidationError
from .pdf417_renderer import encode_pdf417, render_svg, render_png_base64, render_png_bytes


@dataclass
class CompileResult:
    """Result of barcode compilation."""
    state_code: str
    state_name: str
    raw_aamva: str
    svg: str
    png_base64: str
    barcode_width: int
    barcode_height: int


def compile_barcode(
    state_code: str,
    field_data: dict[str, str],
    config: dict[str, Any],
    skip_validation: bool = False,
) -> CompileResult:
    """
    Full compilation pipeline: validate → build → encode → render.

    Args:
        state_code: e.g. "WI"
        field_data: dict mapping element IDs to values
        config: state config dict
        skip_validation: if True, skip field validation (for batch/testing)

    Returns:
        CompileResult with SVG, PNG base64, raw string, and metadata.

    Raises:
        ValidationError: if validation fails
    """
    # Step 1: Validate
    if not skip_validation:
        errors = validate(field_data, config)
        if errors:
            raise ValidationError(errors)

    # Step 2: Build AAMVA raw string
    raw = build_aamva_string(field_data, config)

    # Step 3: Encode PDF417
    codes = encode_pdf417(raw, config)

    # Step 4: Get barcode dimensions
    bc_w, bc_h = pdf417gen_barcode_size(codes, config)

    # Step 5: Render outputs
    svg = render_svg(codes, config)
    png_b64 = render_png_base64(codes, config)

    return CompileResult(
        state_code=state_code,
        state_name=config.get("state_name", state_code),
        raw_aamva=raw,
        svg=svg,
        png_base64=png_b64,
        barcode_width=bc_w,
        barcode_height=bc_h,
    )


def compile_barcode_png_bytes(
    field_data: dict[str, str],
    config: dict[str, Any],
) -> bytes:
    """Compile and return raw PNG bytes (for file download endpoint)."""
    raw = build_aamva_string(field_data, config)
    codes = encode_pdf417(raw, config)
    return render_png_bytes(codes, config)


def pdf417gen_barcode_size(codes: list, config: dict[str, Any]) -> tuple[int, int]:
    """Get rendered barcode pixel dimensions."""
    import pdf417gen.rendering as rendering

    pdf_cfg = config.get("pdf417", {})
    scale = pdf_cfg.get("scale", 3)
    ratio = pdf_cfg.get("ratio", 3)

    w, h = rendering.barcode_size(codes)
    return w * scale, h * scale * ratio
