import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import get_settings
from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.modules.auth.models import User

POSTGRES_TEST_REASON = "PostgreSQL test database is not configured"


@pytest.fixture
def db_engine() -> Generator[Engine, None, None]:
    database_url = os.getenv("TEST_DATABASE_URL")
    if database_url:
        engine = create_engine(database_url, pool_pre_ping=True)
    else:
        engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
    Base.metadata.create_all(engine)
    try:
        yield engine
    finally:
        Base.metadata.drop_all(engine)
        engine.dispose()


@pytest.fixture
def client(db_engine: Engine) -> Generator[TestClient, None, None]:
    testing_sessions = sessionmaker(bind=db_engine, autoflush=False, autocommit=False)

    def override_get_db() -> Generator[Session, None, None]:
        with testing_sessions() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def test_register_creates_user_and_local_http_session(client: TestClient) -> None:
    response = client.post(
        "/auth/register",
        json={"email": "Person@example.com", "password": "correct horse battery"},
    )

    assert response.status_code == 201
    assert response.json()["email"] == "person@example.com"
    assert "password_hash" not in response.json()
    cookie_attributes = {
        part.strip().lower().split("=", 1)[0]
        for part in response.headers["set-cookie"].split(";")
    }
    assert "httponly" in cookie_attributes
    assert "samesite" in cookie_attributes
    assert "secure" not in cookie_attributes
    assert client.get("/auth/me").json()["id"] == response.json()["id"]


def test_register_rejects_duplicate_email_case_insensitively(client: TestClient) -> None:
    payload = {"email": "person@example.com", "password": "correct horse battery"}
    assert client.post("/auth/register", json=payload).status_code == 201

    response = client.post(
        "/auth/register",
        json={"email": "PERSON@example.com", "password": "another secure password"},
    )

    assert response.status_code == 409


def test_register_rejects_short_password(client: TestClient) -> None:
    response = client.post(
        "/auth/register", json={"email": "person@example.com", "password": "short"}
    )

    assert response.status_code == 422


def test_production_session_cookie_remains_secure(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(get_settings(), "app_env", "production")

    response = client.post(
        "/auth/register",
        json={"email": "production@example.com", "password": "correct horse battery"},
    )

    assert response.status_code == 201
    cookie_attributes = {
        part.strip().lower().split("=", 1)[0]
        for part in response.headers["set-cookie"].split(";")
    }
    assert "secure" in cookie_attributes


def test_login_accepts_valid_credentials(client: TestClient) -> None:
    client.post(
        "/auth/register",
        json={"email": "person@example.com", "password": "correct horse battery"},
    )
    client.post("/auth/logout")

    response = client.post(
        "/auth/login",
        json={"email": "PERSON@example.com", "password": "correct horse battery"},
    )

    assert response.status_code == 200
    assert response.json()["email"] == "person@example.com"
    assert client.get("/auth/me").status_code == 200


def test_login_rejects_incorrect_credentials(client: TestClient) -> None:
    response = client.post(
        "/auth/login",
        json={"email": "person@example.com", "password": "wrong password"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_private_endpoint_rejects_missing_session(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401


def test_logout_revokes_the_server_session(client: TestClient) -> None:
    client.post(
        "/auth/register",
        json={"email": "person@example.com", "password": "correct horse battery"},
    )
    assert client.get("/auth/me").status_code == 200

    response = client.post("/auth/logout")

    assert response.status_code == 204
    assert client.get("/auth/me").status_code == 401


@pytest.mark.skipif(not os.getenv("TEST_DATABASE_URL"), reason=POSTGRES_TEST_REASON)
def test_registration_persists_user_in_postgresql(client: TestClient, db_engine: Engine) -> None:
    assert db_engine.dialect.name == "postgresql"
    response = client.post(
        "/auth/register",
        json={"email": "persisted@example.com", "password": "correct horse battery"},
    )

    assert response.status_code == 201
    with Session(db_engine) as db:
        persisted_user = db.scalar(select(User).where(User.email == "persisted@example.com"))
        assert persisted_user is not None
        assert persisted_user.password_hash.startswith("$argon2id$")
