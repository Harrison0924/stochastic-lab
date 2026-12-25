from pathlib import Path
import os
BASE=Path(__file__).resolve().parent
SECRET_KEY=os.getenv("DJANGO_SECRET_KEY","single-user-loopback-no-auth")
ALLOWED_HOSTS=[host.strip() for host in os.getenv("DJANGO_ALLOWED_HOSTS","127.0.0.1,localhost,testserver").split(",")]
ROOT_URLCONF="api"
INSTALLED_APPS=["rest_framework","lab"]
REST_FRAMEWORK={"UNAUTHENTICATED_USER":None,"DEFAULT_AUTHENTICATION_CLASSES":[],"DEFAULT_RENDERER_CLASSES":["rest_framework.renderers.JSONRenderer"],"DEFAULT_PARSER_CLASSES":["rest_framework.parsers.JSONParser"]}
DATABASES={"default":{"ENGINE":"django.db.backends.sqlite3","NAME":os.getenv("LAB_TEST_DATABASE",BASE/"lab.sqlite3")}}
DEFAULT_AUTO_FIELD="django.db.models.BigAutoField"
