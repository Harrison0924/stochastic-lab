"""Keep the existing single-owner database private behind the authenticated proxy."""
import os
import secrets
import re

from django.conf import settings
from django.http import JsonResponse

LOCAL = {"localhost", "127.0.0.1", "testserver"}


def trusted(request):
    host = request.get_host().split(":")[0].lower()
    token = os.getenv("LAB_PROXY_TOKEN", "")
    owner = os.getenv("LAB_OWNER", "")
    headers = request.headers
    request.lab_sync = False
    if request.META.get("REMOTE_ADDR") not in ("127.0.0.1", "::1"):
        return False
    # DRF JSON views are exempt from form CSRF. Check both local and proxy writes.
    if request.method == "POST":
        origin = headers.get("Origin")
        allowed = {"https://" + request.get_host()}
        if host in LOCAL:
            allowed.add("http://" + request.get_host())
        if (origin is not None and origin not in allowed) or headers.get("Sec-Fetch-Site") == "cross-site":
            return False
    if not token and not owner and set(settings.ALLOWED_HOSTS) <= LOCAL:
        return host in LOCAL and not any(k in headers for k in (
            "X-Lab-Token", "X-Lab-User", "Forwarded", "X-Forwarded-For", "X-Forwarded-Proto", "X-Real-IP"))
    if len(token.strip()) < 32 or not owner.strip() or owner != owner.strip():
        return False
    request.lab_sync = (
        secrets.compare_digest(token.encode(), headers.get("X-Lab-Token", "").encode())
        and secrets.compare_digest(owner.encode(), headers.get("X-Lab-User", "").encode())
    )
    return request.lab_sync


def access(get_response):
    def middleware(request):
        if not trusted(request):
            response = JsonResponse({"error": "Owner access required. Check sign-in and proxy settings."}, status=403)
        else:
            response = get_response(request)
        response["X-Content-Type-Options"] = "nosniff"
        path = request.path
        if response.status_code >= 400 or path.startswith("/api/"):
            response["Cache-Control"] = "private, no-store"
        elif re.fullmatch(r"/assets/[^/]+-[\w-]{8}\.(js|css|woff2?|ttf)", path):
            response["Cache-Control"] = "private, max-age=31536000, immutable"
        else:
            response["Cache-Control"] = "private, no-cache"
        if response.status_code == 200:
            for ext, mime in {".webmanifest":"application/manifest+json", ".js":"text/javascript", ".css":"text/css"}.items():
                if path.endswith(ext):
                    response["Content-Type"] = mime
        return response
    return middleware

