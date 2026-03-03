"""
PDF417 Encoder & Renderer

Encodes an AAMVA raw string into PDF417 barcode and renders as SVG or PNG.
Wraps the pdf417gen library with rendering parameters from state config.
"""

import base64
import io
from typing import Any

import pdf417gen


def encode_pdf417(raw_string: str, config: dict[str, Any]) -> list:
    """
    Encode raw AAMVA string into PDF417 codewords.

    Args:
        raw_string: the raw AAMVA barcode string
        config: state config dict (uses config["pdf417"] for encoding params)

    Returns:
        pdf417gen code list (list of lists of codeword ints)
    """
    pdf_cfg = config.get("pdf417", {})
    columns = pdf_cfg.get("columns", 19)
    security_level = pdf_cfg.get("security_level", 2)

    return pdf417gen.encode(raw_string, columns=columns, security_level=security_level)


def render_svg(codes: list, config: dict[str, Any]) -> str:
    """
    Render PDF417 codes as SVG string.

    Returns:
        SVG content as a string.
    """
    pdf_cfg = config.get("pdf417", {})
    scale = pdf_cfg.get("scale", 3)
    ratio = pdf_cfg.get("ratio", 3)

    svg_tree = pdf417gen.render_svg(
        codes,
        scale=scale,
        ratio=ratio,
        description=f"AAMVA PDF417 Barcode - {config.get('state_name', 'Unknown')} - Compiler v2.0",
    )

    # Write ElementTree to string
    buf = io.StringIO()
    svg_tree.write(buf, xml_declaration=True, encoding="unicode")
    return buf.getvalue()


def render_png_base64(codes: list, config: dict[str, Any]) -> str:
    """
    Render PDF417 codes as PNG and return base64-encoded string.

    Returns:
        Base64-encoded PNG image string.
    """
    pdf_cfg = config.get("pdf417", {})
    scale = pdf_cfg.get("scale", 3)
    ratio = pdf_cfg.get("ratio", 3)
    padding = pdf_cfg.get("padding", 10)

    img = pdf417gen.render_image(codes, scale=scale, ratio=ratio, padding=padding)

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return base64.b64encode(buf.read()).decode("ascii")


def render_png_bytes(codes: list, config: dict[str, Any]) -> bytes:
    """
    Render PDF417 codes as raw PNG bytes (for file download).
    """
    pdf_cfg = config.get("pdf417", {})
    scale = pdf_cfg.get("scale", 3)
    ratio = pdf_cfg.get("ratio", 3)
    padding = pdf_cfg.get("padding", 10)

    img = pdf417gen.render_image(codes, scale=scale, ratio=ratio, padding=padding)

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return buf.read()
