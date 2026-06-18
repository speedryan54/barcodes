import os
import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from engine.db import execute_query

# Load environment variables
load_dotenv()

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Security schemes
security = HTTPBearer()

SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
if not SUPABASE_URL:
    SUPABASE_URL = "https://xewsfnvafmfqehgtirxq.supabase.co"

SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

# Legacy/symmetric (HS256) projects sign session JWTs with this shared secret.
# Projects migrated to asymmetric signing keys (ES256/RS256) are verified via JWKS.
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")

# Algorithms verified against the asymmetric public keys served from JWKS.
ASYMMETRIC_ALGORITHMS = ["ES256", "RS256"]

# Construct JWKS URL
JWKS_URL = f"{SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"

headers = {}
if SUPABASE_ANON_KEY:
    headers["apikey"] = SUPABASE_ANON_KEY
    headers["Authorization"] = f"Bearer {SUPABASE_ANON_KEY}"

jwks_client = jwt.PyJWKClient(JWKS_URL, headers=headers)

class UserIdentity:
    def __init__(self, user_id: str, email: str, roles: list[str]):
        self.id = user_id
        self.email = email
        self.roles = roles

    def is_admin(self) -> bool:
        return "admin" in self.roles

def verify_jwt(token: str) -> dict:
    try:
        # Pick the verification key strictly by the token's declared algorithm to
        # avoid algorithm-confusion attacks (e.g. forging an HS256 token signed
        # with the public JWKS key). HS256 -> shared secret, ES256/RS256 -> JWKS.
        alg = jwt.get_unverified_header(token).get("alg")

        if alg == "HS256":
            if not SUPABASE_JWT_SECRET:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Server is not configured to verify HS256 tokens",
                )
            payload = jwt.decode(
                token,
                SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated",
            )
        elif alg in ASYMMETRIC_ALGORITHMS:
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=ASYMMETRIC_ALGORITHMS,
                audience="authenticated",
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Unsupported token algorithm: {alg}",
            )
        return payload
    except HTTPException:
        raise
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired"
        )
    except jwt.InvalidTokenError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Signature verification failed: {str(e)}"
        )

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> UserIdentity:
    token = credentials.credentials
    payload = verify_jwt(token)
    
    user_id = payload.get("sub")
    email = payload.get("email")
    
    if not user_id or not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload is missing user identifiers"
        )

    # Check and sync profile in the database
    # 1. Look up profile
    profile = execute_query(
        "SELECT id, email FROM profiles WHERE id = %s",
        (user_id,),
        fetch_one=True
    )
    
    if not profile:
        # Sync profile (upsert/insert)
        try:
            # Create profile
            execute_query(
                "INSERT INTO profiles (id, email) VALUES (%s, %s) ON CONFLICT (id) DO NOTHING",
                (user_id, email)
            )
            # Fetch user role ID
            user_role = execute_query(
                "SELECT id FROM roles WHERE name = 'user'",
                fetch_one=True
            )
            if user_role:
                role_id = user_role[0]
                execute_query(
                    "INSERT INTO user_roles (user_id, role_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
                    (user_id, role_id)
                )
            # Create a default balance of $10.00 for new users to test compilation
            execute_query(
                "INSERT INTO balances (user_id, amount) VALUES (%s, 10.00) ON CONFLICT DO NOTHING",
                (user_id,)
            )
        except Exception as e:
            print(f"Error syncing user profile: {e}")

    # 2. Get user roles
    user_roles_data = execute_query(
        """
        SELECT r.name FROM roles r
        JOIN user_roles ur ON ur.role_id = r.id
        WHERE ur.user_id = %s
        """,
        (user_id,),
        fetch=True
    )
    roles = [row[0] for row in user_roles_data] if user_roles_data else []

    # If no roles found for some reason, default to ['user']
    if not roles:
        roles = ["user"]

    return UserIdentity(user_id=user_id, email=email, roles=roles)

def require_admin(current_user: UserIdentity = Depends(get_current_user)) -> UserIdentity:
    if not current_user.is_admin():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Admin rights required"
        )
    return current_user

@router.get("/me")
def get_me(current_user: UserIdentity = Depends(get_current_user)):
    # Fetch current balance
    balance_data = execute_query(
        "SELECT amount FROM balances WHERE user_id = %s",
        (current_user.id,),
        fetch_one=True
    )
    balance = float(balance_data[0]) if balance_data else 0.0

    return {
        "id": current_user.id,
        "email": current_user.email,
        "roles": current_user.roles,
        "balance": balance
    }

@router.get("/transactions")
def list_transactions(current_user: UserIdentity = Depends(get_current_user)):
    """List balance transactions for the current user."""
    rows = execute_query(
        """
        SELECT id, amount, type, description, created_at FROM balance_transactions
        WHERE user_id = %s
        ORDER BY created_at DESC
        """,
        (current_user.id,),
        fetch=True
    )
    txs = []
    if rows:
        for r in rows:
            txs.append({
                "id": r[0],
                "amount": float(r[1]),
                "type": r[2],
                "description": r[3],
                "created_at": r[4].isoformat() if r[4] else None
            })
    return {"transactions": txs}

@router.post("/topup")
def topup_balance(current_user: UserIdentity = Depends(get_current_user)):
    """Simulate topping up $20.00 to user account balance."""
    execute_query("UPDATE balances SET amount = amount + 20.00 WHERE user_id = %s", (current_user.id,))
    execute_query(
        "INSERT INTO balance_transactions (user_id, amount, type, description) VALUES (%s, 20.00, 'topup', %s)",
        (current_user.id, "Simulated account top-up +$20.00")
    )
    return {"status": "ok", "message": "Topped up $20.00 successfully"}
