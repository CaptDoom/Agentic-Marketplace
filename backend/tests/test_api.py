from __future__ import annotations

import os
import sys
from pathlib import Path

from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

TEST_DB = Path(__file__).resolve().parent / "test_swadeshcart.db"
if TEST_DB.exists():
    TEST_DB.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"
os.environ["OTP_FIXED_CODE"] = "123456"
os.environ["APP_SECRET"] = "test-secret"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.database import SessionLocal, engine
from main import app
from models import Base
from models.commerce import Product, ProductMedia, ProvenanceEntry, Seller

client = TestClient(app)


def migrate_database() -> None:
    config = Config(str(Path(__file__).resolve().parents[1] / "alembic.ini"))
    config.set_main_option("script_location", str(Path(__file__).resolve().parents[1] / "alembic"))
    config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])
    command.upgrade(config, "head")


def reset_database() -> None:
    if TEST_DB.exists():
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)
        return
    migrate_database()


def seed_catalog(session: Session) -> dict[str, str]:
    approved = Seller(
        display_name="Kutch Legacy",
        slug="kutch-legacy",
        state="Gujarat",
        verification_status="approved",
        gst_number="24ABCDE1234F1Z5",
        msme_number="UDYAM-GJ-1234567",
    )
    pending = Seller(display_name="Imported Goods", slug="imported-goods", state="Delhi", verification_status="pending")
    session.add_all([approved, pending])
    session.flush()

    product = Product(
        seller_id=approved.id,
        slug="ceramic-indigo-chalice",
        name="Ceramic Indigo Chalice",
        subtitle="Jaipur Blue Pottery",
        description="Hand-painted blue pottery crafted in Jaipur for elevated hosting.",
        category="home-decor",
        state="Rajasthan",
        price_paise=345000,
        compare_at_paise=395000,
        rating_average=4.8,
        review_count=128,
        primary_image_url="https://images.example.com/chalice.jpg",
        primary_video_url="https://videos.example.com/chalice.mp4",
        has_ar=False,
        has_video=True,
        is_gi_tagged=True,
        is_organic=False,
        colors=["Indigo", "Ivory"],
        sizes=["Standard"],
        trust_notes=["Free shipping over ₹5k", "15-day returns", "Secure checkout"],
        embedding_text="blue pottery jaipur handcrafted indigo hosting decor",
    )
    second_product = Product(
        seller_id=approved.id,
        slug="crimson-warrior-wrap",
        name="Crimson Warrior Wrap",
        subtitle="Naga handloom shawl",
        description="A dramatic woven wrap with artisan storytelling and soft drape.",
        category="fashion",
        state="Nagaland",
        price_paise=890000,
        compare_at_paise=990000,
        rating_average=4.9,
        review_count=64,
        primary_image_url="https://images.example.com/wrap.jpg",
        primary_video_url=None,
        has_ar=True,
        has_video=False,
        is_gi_tagged=False,
        is_organic=False,
        colors=["Crimson", "Charcoal"],
        sizes=["Free Size"],
        trust_notes=["Free shipping over ₹5k", "15-day returns", "Secure checkout"],
        embedding_text="naga handloom wrap gift heritage fashion",
    )
    hidden_product = Product(
        seller_id=pending.id,
        slug="shadow-product",
        name="Shadow Product",
        subtitle="Should not be listed",
        description="Not approved for sale.",
        category="beauty",
        state="Delhi",
        price_paise=120000,
        compare_at_paise=None,
        rating_average=4.0,
        review_count=1,
        primary_image_url="https://images.example.com/hidden.jpg",
        primary_video_url=None,
        has_ar=False,
        has_video=False,
        is_gi_tagged=False,
        is_organic=False,
        colors=[],
        sizes=[],
        trust_notes=[],
        embedding_text="hidden product",
    )
    session.add_all([product, second_product, hidden_product])
    session.flush()

    session.add_all(
        [
            ProductMedia(
                product_id=product.id,
                media_type="image",
                url=product.primary_image_url,
                alt_text="Blue pottery chalice",
                sort_order=0,
                is_primary=True,
            ),
            ProductMedia(
                product_id=product.id,
                media_type="video",
                url=product.primary_video_url,
                alt_text="Artisan video",
                sort_order=1,
                is_primary=False,
            ),
            ProvenanceEntry(
                product_id=product.id,
                stage_name="Clay Sourcing",
                location="Jaipur",
                artisan_name="Sarla Devi",
                image_url="https://images.example.com/provenance-1.jpg",
                video_url=None,
                description="Local clay selected and prepped by master potters.",
                sort_order=1,
            ),
            ProvenanceEntry(
                product_id=product.id,
                stage_name="Hand Painting",
                location="Jaipur",
                artisan_name="Imran Khan",
                image_url="https://images.example.com/provenance-2.jpg",
                video_url="https://videos.example.com/provenance-2.mp4",
                description="Indigo motifs painted by hand using heritage techniques.",
                sort_order=2,
            ),
        ]
    )
    session.commit()
    return {
        "seller_id": approved.id,
        "product_id": product.id,
        "product_slug": product.slug,
        "second_product_id": second_product.id,
    }


def create_session() -> Session:
    return SessionLocal()


def setup_function() -> None:
    reset_database()


def authenticate(phone: str = "9999999999", name: str = "Aanya Mehta") -> dict[str, str]:
    requested = client.post("/api/auth/otp/request", json={"phone": phone, "channel": "sms"})
    assert requested.status_code == 200
    verified = client.post("/api/auth/otp/verify", json={"phone": phone, "code": "123456", "full_name": name})
    assert verified.status_code == 200
    token = verified.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_root() -> None:
    response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["message"] == "SwadeshCart API is running"
    assert "desi_curator_discovery" in body["features"]


def test_otp_auth_and_profile() -> None:
    headers = authenticate()
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["phone"] == "9999999999"


def test_products_listing_detail_and_provenance() -> None:
    session = create_session()
    try:
        seeded = seed_catalog(session)
    finally:
        session.close()

    listing = client.get("/api/products", params={"state": "Rajasthan"})
    assert listing.status_code == 200
    payload = listing.json()
    assert payload["total"] == 1
    assert payload["items"][0]["slug"] == seeded["product_slug"]
    assert "100% Made in India" in payload["items"][0]["badges"]

    detail = client.get(f"/api/products/{seeded['product_slug']}")
    assert detail.status_code == 200
    assert detail.json()["media"][0]["is_primary"] is True

    provenance = client.get(f"/api/products/{seeded['product_slug']}/provenance")
    assert provenance.status_code == 200
    assert len(provenance.json()) == 2


def test_ai_discover_only_returns_approved_made_in_india_products() -> None:
    session = create_session()
    try:
        seed_catalog(session)
    finally:
        session.close()

    response = client.post("/api/ai/discover", json={"query": "gift-worthy indigo decor from Jaipur"})
    assert response.status_code == 200
    body = response.json()
    assert body["products"][0]["slug"] == "ceramic-indigo-chalice"
    assert all(item["country_of_origin"] == "India" for item in body["products"])


def test_order_checkout_unlocks_badges() -> None:
    session = create_session()
    try:
        seeded = seed_catalog(session)
    finally:
        session.close()

    headers = authenticate(phone="8888888888")
    order_response = client.post(
        "/api/orders",
        headers=headers,
        json={
            "items": [
                {"product_id": seeded["product_id"], "quantity": 1},
                {"product_id": seeded["second_product_id"], "quantity": 1},
            ],
            "address": {
                "full_name": "Aanya Mehta",
                "phone": "8888888888",
                "address_line1": "22 Marine Drive",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pincode": "400001",
            },
        },
    )
    assert order_response.status_code == 200
    order = order_response.json()
    assert order["razorpay_order_id"].startswith("order_")

    badges = client.get("/api/user/badges", headers=headers)
    assert badges.status_code == 200
    payload = badges.json()
    assert payload["unlocked_count"] == 2
    assert "3 more states" in payload["next_reward"]


def test_admin_approval_route() -> None:
    session = create_session()
    try:
        seller = Seller(display_name="Pending Seller", slug="pending-seller", state="Tamil Nadu", verification_status="pending")
        session.add(seller)
        session.commit()
        seller_id = seller.id
    finally:
        session.close()

    response = client.post(f"/api/admin/sellers/{seller_id}/approval", json={"approved": True, "notes": "GST verified"})
    assert response.status_code == 200
    assert response.json()["status"] == "approved"


def test_admin_seller_queue_lists_and_filters_sellers() -> None:
    session = create_session()
    try:
        pending = Seller(display_name="Pending Seller", slug="pending-seller", state="Tamil Nadu", verification_status="pending")
        approved = Seller(display_name="Approved Seller", slug="approved-seller", state="Gujarat", verification_status="approved")
        session.add_all([pending, approved])
        session.commit()
    finally:
        session.close()

    all_sellers = client.get("/api/admin/sellers")
    assert all_sellers.status_code == 200
    assert len(all_sellers.json()) == 2

    pending_only = client.get("/api/admin/sellers", params={"status": "pending"})
    assert pending_only.status_code == 200
    payload = pending_only.json()
    assert len(payload) == 1
    assert payload[0]["slug"] == "pending-seller"
