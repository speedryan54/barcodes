"""
States Router — GET /api/states and GET /api/states/{code}
"""

from fastapi import APIRouter, HTTPException

from engine.config_loader import ConfigLoader

router = APIRouter(prefix="/api/states", tags=["states"])

# Shared config loader instance (set from main.py)
_loader: ConfigLoader | None = None


def set_loader(loader: ConfigLoader):
    global _loader
    _loader = loader


def get_loader() -> ConfigLoader:
    if _loader is None:
        raise RuntimeError("ConfigLoader not initialized")
    return _loader


@router.get("")
def list_states():
    """Return list of all supported states."""
    loader = get_loader()
    return {
        "states": loader.list_states(),
        "count": len(loader.state_codes),
    }


@router.get("/{state_code}")
def get_state_schema(state_code: str):
    """Return full config schema for a specific state (drives the frontend form)."""
    loader = get_loader()
    config = loader.get(state_code.upper())
    if config is None:
        raise HTTPException(
            status_code=404,
            detail=f"State '{state_code.upper()}' not found. Available: {loader.state_codes}",
        )
    return config


@router.get("/{state_code}/sample")
def get_state_sample(state_code: str):
    """Return sample pre-filled data for a state (for testing / demo)."""
    loader = get_loader()
    config = loader.get(state_code.upper())
    if config is None:
        raise HTTPException(status_code=404, detail=f"State '{state_code.upper()}' not found")

    sample: dict[str, str] = {}

    # New-style: user_fields list
    for field_def in config.get("user_fields", []):
        fid = field_def.get("id", "")
        val = field_def.get("default", "") or field_def.get("placeholder", "")
        if val and fid:
            sample[fid] = str(val)

    # Legacy: dl_fields + jurisdiction_fields
    if not sample:
        for field_def in config.get("dl_fields", []) + config.get("jurisdiction_fields", []):
            fid = field_def.get("id", "")
            val = field_def.get("default", "") or field_def.get("sample", "")
            if val and fid:
                sample[fid] = str(val)

    return {
        "state_code": state_code.upper(),
        "state_name": config.get("state_name", ""),
        "sample_data": sample,
    }


@router.post("/reload")
def reload_configs():
    """Hot-reload all state configs from disk."""
    loader = get_loader()
    loader.reload()
    return {"message": "Configs reloaded", "states": loader.state_codes}
