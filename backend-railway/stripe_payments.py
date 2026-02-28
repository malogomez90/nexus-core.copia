import os
import stripe
from dotenv import load_dotenv
from fastapi import HTTPException, status
from db import get_conn

load_dotenv()

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET")
STRIPE_PRICE_ID_MONTHLY = os.getenv("STRIPE_PRICE_ID_MONTHLY")
STRIPE_PRICE_ID_ANNUAL = os.getenv("STRIPE_PRICE_ID_ANNUAL")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
TRIAL_DAYS = int(os.getenv("STRIPE_TRIAL_DAYS", "7"))

TRIAL_CREDITS = int(os.getenv("TRIAL_CREDITS", "40"))
MONTHLY_CREDITS = int(os.getenv("MONTHLY_CREDITS", "300"))
ANNUAL_MONTHLY_EQUIVALENT_CREDITS = int(os.getenv("ANNUAL_MONTHLY_EQUIVALENT_CREDITS", "400"))
REFERRAL_COMMISSION_RATE = float(os.getenv("REFERRAL_COMMISSION_RATE", "0.25"))


def _credits_for_plan(plan: str) -> int:
    if plan == "annual":
        return ANNUAL_MONTHLY_EQUIVALENT_CREDITS
    return MONTHLY_CREDITS


def _price_id_for_plan(plan: str) -> str | None:
    if plan == "annual":
        return STRIPE_PRICE_ID_ANNUAL
    return STRIPE_PRICE_ID_MONTHLY


def create_checkout_session(user: dict, plan: str = "monthly") -> str:
    """Crea una sesión de Stripe Checkout y devuelve la URL de pago."""
    price_id = _price_id_for_plan(plan)
    if plan not in ("monthly", "annual"):
        raise HTTPException(status_code=400, detail="Plan inválido")

    if not stripe.api_key or not price_id:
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
        line_items=[{"price": price_id, "quantity": 1}],
        mode="subscription",
        subscription_data={
            "trial_period_days": TRIAL_DAYS,
            "metadata": {
                "plan": plan,
                "credits_per_cycle": str(_credits_for_plan(plan)),
                "trial_credits": str(TRIAL_CREDITS),
            },
        },
        metadata={"plan": plan},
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
        _handle_checkout_completed(obj)
    elif event_type == "invoice.paid":
        _handle_invoice_paid(obj)
    elif event_type == "customer.subscription.updated":
        _handle_subscription_updated(obj)
    elif event_type in ("customer.subscription.deleted", "invoice.payment_failed"):
        _deactivate_subscription(obj["customer"])

    return {"status": "ok"}


def _handle_checkout_completed(session_obj: dict):
    stripe_customer_id = session_obj.get("customer")
    if not stripe_customer_id:
        return

    subscription_id = session_obj.get("subscription")
    plan = session_obj.get("metadata", {}).get("plan", "monthly")
    cycle_credits = _credits_for_plan(plan)

    if subscription_id:
        try:
            subscription = stripe.Subscription.retrieve(subscription_id)
            plan = subscription.get("metadata", {}).get("plan", plan)
            cycle_credits = TRIAL_CREDITS if subscription.get("status") == "trialing" else _credits_for_plan(plan)
        except Exception:
            pass

    _activate_subscription(stripe_customer_id, cycle_credits)


def _handle_invoice_paid(invoice_obj: dict):
    stripe_customer_id = invoice_obj.get("customer")
    if not stripe_customer_id:
        return

    subscription_id = invoice_obj.get("subscription")
    cycle_credits = MONTHLY_CREDITS
    if subscription_id:
        try:
            subscription = stripe.Subscription.retrieve(subscription_id)
            plan = subscription.get("metadata", {}).get("plan", "monthly")
            cycle_credits = _credits_for_plan(plan)
        except Exception:
            pass

    _activate_subscription(stripe_customer_id, cycle_credits)
    _record_referral_commission(invoice_obj)


def _handle_subscription_updated(subscription_obj: dict):
    stripe_customer_id = subscription_obj.get("customer")
    if not stripe_customer_id:
        return

    status_value = subscription_obj.get("status")
    if status_value in ("active", "trialing"):
        plan = subscription_obj.get("metadata", {}).get("plan", "monthly")
        credits = TRIAL_CREDITS if status_value == "trialing" else _credits_for_plan(plan)
        _activate_subscription(stripe_customer_id, credits)
    elif status_value in ("canceled", "unpaid", "incomplete_expired", "past_due"):
        _deactivate_subscription(stripe_customer_id)


def _activate_subscription(stripe_customer_id: str, credits: int):
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            "UPDATE users SET subscription_tier = 'pro', credits = %s WHERE stripe_customer_id = %s",
            (credits, stripe_customer_id),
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


def _record_referral_commission(invoice_obj: dict):
    invoice_id = invoice_obj.get("id")
    stripe_customer_id = invoice_obj.get("customer")
    amount_paid_cents = int(invoice_obj.get("amount_paid") or 0)
    currency = (invoice_obj.get("currency") or "eur").lower()

    if not invoice_id or not stripe_customer_id or amount_paid_cents <= 0:
        return

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT id, referred_by_user_id
            FROM users
            WHERE stripe_customer_id = %s
            """,
            (stripe_customer_id,),
        )
        row = cur.fetchone()
        if not row:
            return

        referee_user_id, referrer_user_id = row[0], row[1]
        if not referrer_user_id:
            return

        commission_cents = int(round(amount_paid_cents * REFERRAL_COMMISSION_RATE))
        if commission_cents <= 0:
            return

        cur.execute(
            """
            INSERT INTO referral_commissions (
                referrer_user_id,
                referee_user_id,
                stripe_invoice_id,
                amount_paid_cents,
                commission_rate,
                commission_cents,
                currency,
                status
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'earned')
            ON CONFLICT (stripe_invoice_id) DO NOTHING
            RETURNING id
            """,
            (
                referrer_user_id,
                referee_user_id,
                invoice_id,
                amount_paid_cents,
                REFERRAL_COMMISSION_RATE,
                commission_cents,
                currency,
            ),
        )
        inserted = cur.fetchone()
        if not inserted:
            return

        cur.execute(
            "UPDATE users SET referral_balance_cents = COALESCE(referral_balance_cents, 0) + %s WHERE id = %s",
            (commission_cents, referrer_user_id),
        )
    finally:
        conn.close()
