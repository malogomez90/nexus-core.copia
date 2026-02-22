import os
import stripe
from dotenv import load_dotenv
from fastapi import HTTPException, status
from db import get_conn

load_dotenv()

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET")
STRIPE_PRICE_ID = os.getenv("STRIPE_PRICE_ID")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

PRO_CREDITS = 9999


def create_checkout_session(user: dict) -> str:
    """Crea una sesión de Stripe Checkout y devuelve la URL de pago."""
    if not stripe.api_key or not STRIPE_PRICE_ID:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Pagos no configurados.")

    customer_id = user.get("stripe_customer_id")

    if not customer_id:
        customer = stripe.Customer.create(
            email=user["email"],
            name=user.get("full_name", ""),
            metadata={"user_id": str(user["id"])},
        )
        customer_id = customer.id
        conn = get_conn()
        try:
            cur = conn.cursor()
            cur.execute("UPDATE users SET stripe_customer_id = %s WHERE id = %s", (customer_id, user["id"]))
        finally:
            conn.close()

    session = stripe.checkout.Session.create(
        customer=customer_id,
        line_items=[{"price": STRIPE_PRICE_ID, "quantity": 1}],
        mode="subscription",
        success_url=f"{FRONTEND_URL}?payment=success",
        cancel_url=f"{FRONTEND_URL}?payment=cancel",
    )
    return session.url


def create_portal_session(user: dict) -> str:
    """Crea una sesión del portal de Stripe para gestionar la suscripción."""
    customer_id = user.get("stripe_customer_id")
    if not customer_id:
        raise HTTPException(status_code=400, detail="No tienes una suscripción activa.")

    session = stripe.billing_portal.Session.create(
        customer=customer_id,
        return_url=FRONTEND_URL,
    )
    return session.url


def handle_webhook(payload: bytes, sig_header: str):
    """Procesa eventos de webhook de Stripe."""
    if not STRIPE_WEBHOOK_SECRET:
        raise HTTPException(status_code=503, detail="Webhooks no configurados.")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, STRIPE_WEBHOOK_SECRET)
    except ValueError:
        raise HTTPException(status_code=400, detail="Payload inválido.")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Firma inválida.")

    event_type = event["type"]
    obj = event["data"]["object"]

    if event_type == "checkout.session.completed":
        _activate_subscription(obj["customer"])
    elif event_type in ("customer.subscription.deleted", "invoice.payment_failed"):
        _deactivate_subscription(obj["customer"])

    return {"status": "ok"}


def _activate_subscription(stripe_customer_id: str):
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            "UPDATE users SET subscription_tier = 'pro', credits = %s WHERE stripe_customer_id = %s",
            (PRO_CREDITS, stripe_customer_id),
        )
    finally:
        conn.close()


def _deactivate_subscription(stripe_customer_id: str):
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            "UPDATE users SET subscription_tier = 'free', credits = 0 WHERE stripe_customer_id = %s",
            (stripe_customer_id,),
        )
    finally:
        conn.close()
