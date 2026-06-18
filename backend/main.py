"""
AAMVA PDF417 Barcode Compiler — FastAPI Backend
Assignment 6 - University of Wisconsin Cybersecurity
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from engine.config_loader import ConfigLoader
from routers import states, compile, auth, admin, drafts, history

# Initialize the config loader
loader = ConfigLoader()

# Inject loader into routers
states.set_loader(loader)
compile.set_loader(loader)
history.set_loader(loader)

# Create FastAPI app
app = FastAPI(
    title="AAMVA PDF417 Barcode Compiler",
    description=(
        "Multi-state AAMVA barcode compiler platform. "
        "Compiles AAMVA-formatted data into PDF417 barcodes (SVG + PNG) "
        "with state-specific field schemas and validation."
    ),
    version="2.0.0",
)

# CORS — allow Next.js frontend (both localhost and 127.0.0.1 aliases)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "https://www.pdf417.me/",
        "https://pdf417.me/",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(states.router)
app.include_router(compile.router)
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(drafts.router)
app.include_router(history.router)


@app.get("/")
def root():
    return {
        "app": "AAMVA PDF417 Barcode Compiler",
        "version": "2.0.0",
        "supported_states": loader.state_codes,
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "states_loaded": len(loader.state_codes),
        "states": loader.state_codes,
    }
