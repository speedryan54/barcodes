"""
State Configuration Loader

Loads per-state JSON configs from the configs/ directory,
caches them in memory, and provides list/get access.
"""

import json
import os
from pathlib import Path
from typing import Any


class ConfigLoader:
    """Loads and caches state configuration JSON files."""

    def __init__(self, config_dir: str | None = None):
        if config_dir is None:
            config_dir = str(Path(__file__).parent.parent / "configs")
        self._config_dir = config_dir
        self._cache: dict[str, dict[str, Any]] = {}
        self._load_all()

    def _load_all(self):
        """Scan configs/ directory and load all JSON files."""
        self._cache.clear()
        config_path = Path(self._config_dir)
        if not config_path.exists():
            return
        for f in config_path.glob("*.json"):
            if f.name.startswith("_"):
                continue  # skip templates like _template.json
            try:
                with open(f, "r", encoding="utf-8") as fh:
                    data = json.load(fh)
                code = data.get("state_code", f.stem.upper())
                self._cache[code] = data
            except (json.JSONDecodeError, KeyError) as e:
                print(f"Warning: failed to load config {f.name}: {e}")

    def reload(self):
        """Hot-reload all configs from disk."""
        self._load_all()

    def list_states(self) -> list[dict[str, str]]:
        """Return list of supported states with code and name."""
        return [
            {
                "code": cfg["state_code"],
                "name": cfg["state_name"],
                "iin": cfg["iin"],
            }
            for cfg in sorted(self._cache.values(), key=lambda c: c["state_name"])
        ]

    def get(self, state_code: str) -> dict[str, Any] | None:
        """Return full config for a state, or None if not found."""
        return self._cache.get(state_code.upper())

    def has(self, state_code: str) -> bool:
        return state_code.upper() in self._cache

    @property
    def state_codes(self) -> list[str]:
        return sorted(self._cache.keys())
