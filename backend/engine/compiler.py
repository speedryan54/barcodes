"""
Unified AAMVA Barcode Compiler

Pipeline: user_data → compute_fields → build_aamva → encode PDF417 → render SVG/PNG
"""

from dataclasses import dataclass
from typing import Any

from .aamva_builder import build_aamva_string
from .validator import validate, ValidationError
from .pdf417_renderer import encode_pdf417, render_svg, render_png_base64, render_png_bytes


@dataclass
class CompileResult:
    state_code: str
    state_name: str
    raw_aamva: str
    svg: str
    png_base64: str
    barcode_width: int
    barcode_height: int


def _get_compute(config: dict[str, Any]):
    """
    Return the compute module for this state if one exists,
    otherwise return None (falls back to using user data directly).
    """
    state_code = config.get("state_code", "")
    try:
        if state_code == "WI":
            from .compute import compute_fields as wi_compute
            return wi_compute
        elif state_code == "TX":
            from .compute_tx import compute_fields as tx_compute
            return tx_compute
        elif state_code == "PA":
            from .compute_pa import compute_fields as pa_compute
            return pa_compute
        elif state_code == "GA":
            from .compute_ga import compute_fields as ga_compute
            return ga_compute
        elif state_code == "FL":
            from .compute_fl import compute_fields as fl_compute
            return fl_compute
        elif state_code == "IL":
            from .compute_il import compute_fields as il_compute
            return il_compute
        elif state_code == "AL":
            from .compute_al import compute_fields as al_compute
            return al_compute
        elif state_code == "MN":
            from .compute_mn import compute_fields as mn_compute
            return mn_compute
        elif state_code == "NC":
            from .compute_nc import compute_fields as nc_compute
            return nc_compute
        # Future states: add elif blocks here
    except ImportError:
        pass
    return None


def compile_barcode(
    state_code: str,
    field_data: dict[str, str],
    config: dict[str, Any],
    skip_validation: bool = False,
) -> CompileResult:
    """
    Full compilation pipeline:
      1. Compute/derive all auto fields
      2. Validate (optional)
      3. Build AAMVA raw string
      4. Encode PDF417
      5. Render SVG + PNG
    """
    # Step 1: Auto-compute derived fields
    compute_fn = _get_compute(config)
    if compute_fn:
        computed_data = compute_fn(field_data, config)
    else:
        # Legacy: use user data directly (for old-style configs)
        computed_data = dict(field_data)

    # Step 2: Validate user inputs
    if not skip_validation and not compute_fn:
        # Only validate old-style configs (new configs validate via user_fields)
        errors = validate(field_data, config)
        if errors:
            raise ValidationError(errors)

    # Step 3: Build AAMVA raw string
    raw = build_aamva_string(computed_data, config)

    # Step 4: Encode PDF417
    codes = encode_pdf417(raw, config)

    # Step 5: Get dimensions, render
    bc_w, bc_h = _barcode_size_px(codes, config)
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
    compute_fn = _get_compute(config)
    computed_data = compute_fn(field_data, config) if compute_fn else dict(field_data)
    raw = build_aamva_string(computed_data, config)
    codes = encode_pdf417(raw, config)
    return render_png_bytes(codes, config)


def _barcode_size_px(codes: list, config: dict[str, Any]) -> tuple[int, int]:
    import pdf417gen.rendering as rendering
    pdf_cfg = config.get("pdf417", {})
    scale = pdf_cfg.get("scale", 3)
    ratio = pdf_cfg.get("ratio", 3)
    w, h = rendering.barcode_size(codes)
    return w * scale, h * scale * ratio
