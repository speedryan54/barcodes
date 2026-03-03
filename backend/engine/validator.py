"""
Input Validator

Validates user-submitted field data against a state's schema config.
Raises ValueError with descriptive messages on validation failure.
"""

import re
from typing import Any


class ValidationError(Exception):
    """Raised when input data fails validation."""

    def __init__(self, errors: list[str]):
        self.errors = errors
        super().__init__("; ".join(errors))


def validate(field_data: dict[str, str], config: dict[str, Any]) -> list[str]:
    """
    Validate field_data against the state config schema.
    Returns list of error strings (empty = valid).
    """
    errors: list[str] = []

    # Combine DL fields and jurisdiction fields for validation
    all_fields = config.get("dl_fields", []) + config.get("jurisdiction_fields", [])

    for field_def in all_fields:
        fid = field_def["id"]
        name = field_def.get("name", fid)
        required = field_def.get("required", False)
        ftype = field_def.get("type", "text")
        value = field_data.get(fid, "").strip()

        # --- Required check ---
        if required and not value:
            errors.append(f"Missing required field: {name} ({fid})")
            continue

        if not value:
            continue  # optional and empty, skip further checks

        # --- Type-specific validation ---
        if ftype == "date":
            fmt = field_def.get("format", "MMDDYYYY")
            if fmt == "MMDDYYYY":
                if not re.match(r"^\d{8}$", value):
                    errors.append(f"{name} ({fid}): must be 8 digits MMDDYYYY, got '{value}'")
                else:
                    mm, dd = int(value[:2]), int(value[2:4])
                    if mm < 1 or mm > 12:
                        errors.append(f"{name} ({fid}): invalid month {mm}")
                    if dd < 1 or dd > 31:
                        errors.append(f"{name} ({fid}): invalid day {dd}")

        elif ftype == "select":
            options = field_def.get("options", [])
            # Options can be strings or dicts with "value" key
            valid_values = []
            for opt in options:
                if isinstance(opt, dict):
                    valid_values.append(str(opt.get("value", "")))
                else:
                    valid_values.append(str(opt))
            if value not in valid_values:
                errors.append(f"{name} ({fid}): '{value}' not in valid options {valid_values}")

        elif ftype == "height":
            if not re.match(r"^\d{3}\s*IN$", value):
                errors.append(f"{name} ({fid}): must be 'NNN IN' format, got '{value}'")

        elif ftype == "text":
            max_len = field_def.get("max_length")
            if max_len and len(value) > max_len:
                errors.append(f"{name} ({fid}): exceeds max length {max_len}")

    return errors
