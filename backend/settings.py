from pathlib import Path
import os,secrets
BASE=Path(__file__).resolve().parent
SECRET_KEY=os.environ.get("DJANGO_SECRET_KEY") or secrets.token_urlsafe(64)
ALLOWED_HOSTS=[host.strip() for host in os.getenv("DJANGO_ALLOWED_HOSTS","127.0.0.1,localhost,testserver").split(",")]
MIDDLEWARE=[
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "access.access",
    "django.middleware.csrf.CsrfViewMiddleware",
]
CSRF_COOKIE_SECURE=True
ROOT_URLCONF="api"
INSTALLED_APPS=["rest_framework","lab"]
REST_FRAMEWORK={"UNAUTHENTICATED_USER":None,"DEFAULT_AUTHENTICATION_CLASSES":[],"DEFAULT_RENDERER_CLASSES":["rest_framework.renderers.JSONRenderer"],"DEFAULT_PARSER_CLASSES":["rest_framework.parsers.JSONParser"]}
DATABASES={"default":{"ENGINE":"django.db.backends.sqlite3","NAME":os.getenv("LAB_TEST_DATABASE",BASE/"lab.sqlite3")}}
DEFAULT_AUTO_FIELD="django.db.models.BigAutoField"
