import os
from dotenv import load_dotenv
from fastapi import HTTPException, status

load_dotenv()

UPSTASH_REDIS_REST_URL = os.getenv("UPSTASH_REDIS_REST_URL")
UPSTASH_REDIS_REST_TOKEN = os.getenv("UPSTASH_REDIS_REST_TOKEN")

RATE_LIMITS = {
    "free": {"requests": 20, "window_seconds": 3600},
    "pro": {"requests": 100, "window_seconds": 3600},
    "unlimited": {"requests": 999999, "window_seconds": 3600},
}

_redis = None


def get_redis():
    global _redis
    if _redis is None:
        if not UPSTASH_REDIS_REST_URL or not UPSTASH_REDIS_REST_TOKEN:
            return None
        from upstash_redis import Redis
        _redis = Redis(url=UPSTASH_REDIS_REST_URL, token=UPSTASH_REDIS_REST_TOKEN)
    return _redis


def check_rate_limit(user: dict):
    """Verifica que el usuario no haya excedido su límite de consultas por hora.
    Si Upstash no está configurado, se omite silenciosamente."""
    redis = get_redis()
    if redis is None:
        return

    tier = user.get("subscription_tier", "free")
    limits = RATE_LIMITS.get(tier, RATE_LIMITS["free"])
    key = f"rate_limit:{user['id']}"

    current = redis.incr(key)
    if current == 1:
        redis.expire(key, limits["window_seconds"])

    if current > limits["requests"]:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Límite de {limits['requests']} consultas por hora alcanzado. Espera un momento.",
        )
