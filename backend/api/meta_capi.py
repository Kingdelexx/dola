import hashlib
import logging
import os
import time
import httpx
from django.conf import settings

logger = logging.getLogger(__name__)


def _sha256_normalized(value: str) -> str:
    cleaned = (value or "").strip().lower()
    if not cleaned:
        return ""
    return hashlib.sha256(cleaned.encode("utf-8")).hexdigest()


def send_meta_subscribe_event(
    parent,
    subscription=None,
    payment=None,
    reference: str = None,
    event_source_url: str = None,
) -> bool:
    """
    Sends a server-side 'Subscribe' conversion event to Meta Conversions API (CAPI).
    Uses deterministic event_id ('sub_<reference>') for deduplication with the browser Pixel.
    Never raises on network/API errors so payment verification is never blocked.
    """
    access_token = (
        getattr(settings, "META_CAPI_ACCESS_TOKEN", "")
        or os.environ.get("META_CAPI_ACCESS_TOKEN", "")
    ).strip()
    pixel_id = (
        getattr(settings, "META_PIXEL_ID", "")
        or os.environ.get("META_PIXEL_ID", "1158453046588730")
    ).strip()

    if not access_token or not pixel_id:
        return False

    ref = reference or getattr(payment, "payment_reference", None)
    event_id = f"sub_{ref}" if ref else f"sub_{getattr(parent, 'id', 'anon')}_{int(time.time())}"

    user_data = {}
    if parent:
        if getattr(parent, "email", None):
            user_data["em"] = [_sha256_normalized(parent.email)]
        if getattr(parent, "first_name", None):
            user_data["fn"] = [_sha256_normalized(parent.first_name)]
        if getattr(parent, "last_name", None):
            user_data["ln"] = [_sha256_normalized(parent.last_name)]
        if getattr(parent, "id", None):
            user_data["external_id"] = [_sha256_normalized(str(parent.id))]

    plan = getattr(subscription, "plan", None) if subscription else None
    plan_name = getattr(plan, "plan_name", None) or "Family Subscription"
    amount = getattr(payment, "amount", None)
    if amount is None and plan is not None:
        amount = getattr(plan, "amount", None)
    currency = (getattr(payment, "currency", None) or "NGN").upper()

    custom_data = {
        "content_name": plan_name,
        "currency": currency,
    }
    if amount is not None:
        try:
            custom_data["value"] = float(amount)
        except (TypeError, ValueError):
            pass

    frontend_url = (
        os.environ.get("FRONTEND_URL")
        or getattr(settings, "FRONTEND_URL", "")
        or "https://dolacode.com.ng"
    ).rstrip("/")
    source_url = event_source_url or f"{frontend_url}/payment/callback"

    payload = {
        "data": [
            {
                "event_name": "Subscribe",
                "event_time": int(time.time()),
                "event_id": event_id,
                "action_source": "website",
                "event_source_url": source_url,
                "user_data": user_data,
                "custom_data": custom_data,
            }
        ]
    }

    url = f"https://graph.facebook.com/v21.0/{pixel_id}/events"
    try:
        with httpx.Client(timeout=8.0) as client:
            resp = client.post(url, params={"access_token": access_token}, json=payload)
            if resp.status_code == 200:
                logger.info(f"Meta CAPI Subscribe event sent (event_id={event_id})")
                return True
            logger.warning(f"Meta CAPI returned status={resp.status_code}: {resp.text[:300]}")
            return False
    except Exception as exc:
        logger.warning(f"Meta CAPI request failed (event_id={event_id}): {exc}")
        return False
