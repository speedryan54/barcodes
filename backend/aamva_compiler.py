#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import sys, io
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
"""
AAMVA PDF417 Barcode Compiler
Assignment 6 - University of Wisconsin Cybersecurity

Pipeline:
  AAMVA XML  -->  Raw AAMVA String  -->  PDF417 Encode  -->  SVG + PNG output

Usage:
  python aamva_compiler.py sample_input.xml
  python aamva_compiler.py sample_input.xml -o my_barcode
"""

import xml.etree.ElementTree as ET
import sys
import os
import argparse
import subprocess


# ══════════════════════════════════════════════════════════════
#  PHASE 1 — XML Parser → Raw AAMVA String
# ══════════════════════════════════════════════════════════════

def build_aamva_string(xml_path: str) -> str:
    """
    Parse an AAMVA XML file and construct the raw AAMVA barcode string
    per the AAMVA D20 standard (DL/ID Card Design Standard).

    Header format:
        @\\n\\x1e\\r  (4-byte start sentinel)
        ANSI        (file type, 5 bytes incl. trailing space)
        IIIIII      (Issuer ID Number, 6 digits)
        VV          (AAMVA version, 2 digits)
        JJ          (Jurisdiction version, 2 digits)
        NN          (number of subfiles, 2 digits)
        [TT OOOO LLLL] per subfile  (type=2, offset=4, length=4 digits)

    Subfile content:
        TT          (subfile designator, e.g. DL, ZW)
        DXXVALUE\\n  (element id + value, newline-terminated)
        ...
    """
    tree = ET.parse(xml_path)
    root = tree.getroot()

    # ── Read header metadata ─────────────────────────────────
    head    = root.find('head')
    issuer  = head.find('issuer').text.strip()             # e.g. "636031"
    version = head.find('version').text.strip().zfill(2)   # e.g. "10"
    jurver  = head.find('jurver').text.strip().zfill(2)    # e.g. "02"

    # ── Build each subfile's body ────────────────────────────
    subfile_bodies = []
    for sf in root.findall('subfile'):
        designator = sf.get('designator')   # "DL" or "ZW"
        lines = [designator]
        for el in sf.findall('element'):
            eid = el.get('id')
            val = (el.text or '').strip()
            lines.append(f"{eid}{val}")
        # Each element terminated by newline; subfile ends after last element
        body = '\n'.join(lines) + '\n'
        subfile_bodies.append((designator, body))

    num_entries = str(len(subfile_bodies)).zfill(2)

    # ── Calculate header size to derive subfile byte offsets ─
    #
    #  Fixed header bytes:
    #    "\x40\x0a\x1e\x0d"  = 4
    #    "ANSI "              = 5
    #    IIN                  = 6
    #    AAMVA version        = 2
    #    Jurisdiction version = 2
    #    Number of subfiles   = 2
    #                          ─── total = 21
    #
    #  Variable index (per subfile):
    #    designator(2) + offset(4) + length(4) = 10 bytes each
    #
    header_size = 21 + len(subfile_bodies) * 10

    cursor = header_size
    subfile_meta = []   # (designator, offset, length)
    for designator, body in subfile_bodies:
        byte_len = len(body.encode('ascii', errors='replace'))
        subfile_meta.append((designator, cursor, byte_len))
        cursor += byte_len

    # ── Assemble header string ───────────────────────────────
    header = f"\x40\x0a\x1e\x0dANSI {issuer}{version}{jurver}{num_entries}"
    for designator, offset, length in subfile_meta:
        header += f"{designator}{str(offset).zfill(4)}{str(length).zfill(4)}"

    # ── Combine header + all subfile bodies ──────────────────
    body_all = ''.join(body for _, body in subfile_bodies)
    return header + body_all


# (Custom SVG renderer removed — pdf417gen provides render_svg built-in)
# See compile_aamva() below for usage.

# ══════════════════════════════════════════════════════════════
#  PHASE 3 — Dependency installer
# ══════════════════════════════════════════════════════════════

def ensure_deps():
    """Silently install pdf417gen and Pillow if not present."""
    required = [('pdf417gen', 'pdf417gen'), ('PIL', 'Pillow')]
    for import_name, pip_name in required:
        try:
            __import__(import_name)
        except ImportError:
            print(f"  [->] Installing {pip_name} ...")
            subprocess.check_call(
                [sys.executable, '-m', 'pip', 'install', pip_name],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
            )
            print(f"  [OK] {pip_name} ready.")


# ══════════════════════════════════════════════════════════════
#  MAIN — Compiler entry point
# ══════════════════════════════════════════════════════════════

def compile_aamva(xml_path: str, output_prefix: str):
    """
    Full compilation pipeline:
      XML  →  AAMVA raw string  →  PDF417 encode  →  SVG + PNG
    """
    ensure_deps()
    import pdf417gen

    print()
    print("=" * 54)
    print("  AAMVA PDF417 Compiler  - UW Cybersecurity Assignment 6")
    print("=" * 54)

    # -- Step 1: Parse XML -> AAMVA string ----------------------
    print("\n[1/4] Parsing AAMVA XML ...")
    raw = build_aamva_string(xml_path)
    print(f"      Total AAMVA string length : {len(raw)} bytes")
    print(f"      File sentinel             : {repr(raw[:4])}")
    print(f"      Header region (4-41)      : {raw[4:41]}")

    # Save raw string for inspection / debugging
    raw_path = output_prefix + '_aamva_raw.txt'
    with open(raw_path, 'w', encoding='ascii', errors='replace') as f:
        f.write(raw)
    print(f"      Raw string saved          -> {raw_path}")

    # -- Step 2: PDF417 encode ----------------------------------
    print("\n[2/4] Encoding PDF417 ...")
    # columns=19 and security_level=2 produce dimensions close to the
    # Wisconsin reference barcode (wide format, moderate error correction)
    codes = pdf417gen.encode(raw, columns=19, security_level=2)
    # barcode_size returns (cols, rows) in module units
    bc_w, bc_h = pdf417gen.rendering.barcode_size(codes)
    print(f"      Barcode modules (W x H)   : {bc_w} x {bc_h}")
    print(f"      Rendered px (scale=3,r=3) : {bc_w*3} x {bc_h*9}")

    # -- Step 3: Render SVG -------------------------------------
    print("\n[3/4] Rendering SVG ...")
    # pdf417gen.render_svg returns an xml.etree.ElementTree
    svg_tree = pdf417gen.render_svg(
        codes, scale=3, ratio=3,
        description="AAMVA PDF417 Barcode - AAMVA Compiler v1.0 - UW Cybersecurity"
    )
    svg_path = output_prefix + '.svg'
    svg_tree.write(svg_path, xml_declaration=True, encoding='unicode')
    print(f"      Saved -> {svg_path}")

    # -- Step 4: Render PNG -------------------------------------
    print("\n[4/4] Rendering PNG ...")
    img = pdf417gen.render_image(codes, scale=3, ratio=3, padding=10)
    png_path = output_prefix + '.png'
    img.save(png_path)
    print(f"      Saved -> {png_path}")

    print()
    print("=" * 54)
    print("  [OK] Compilation complete!")
    print(f"       SVG  ->  {svg_path}")
    print(f"       PNG  ->  {png_path}")
    print("=" * 54)
    print()


# ── CLI ──────────────────────────────────────────────────────
if __name__ == '__main__':
    parser = argparse.ArgumentParser(
        description='AAMVA PDF417 Barcode Compiler · UW Cybersecurity Assignment 6'
    )
    parser.add_argument(
        'xml_file',
        help='Path to AAMVA XML input file (e.g. sample_input.xml)'
    )
    parser.add_argument(
        '-o', '--output', default='output_barcode',
        help='Output file prefix (default: output_barcode)'
    )
    args = parser.parse_args()

    if not os.path.exists(args.xml_file):
        print(f"Error: XML file not found: {args.xml_file}")
        sys.exit(1)

    compile_aamva(args.xml_file, args.output)
