"""Kaggle CLI wrapper for this cloud container.
The Kaggle key is a Network secret for www.kaggle.com (the proxy adds it to each request), so:
- every request goes to www.kaggle.com/api/v1 (the newest CLI uses api.kaggle.com, which has no key here);
- the CLI can't look the token up to learn the username, so set KAGGLE_USERNAME to the owner's Kaggle username.
No key is stored anywhere (rule 3). Usage: KAGGLE_USERNAME=name python3 tools/kaggle/kg.py kernels status name/slug
"""
import os, sys
os.environ.setdefault("KAGGLE_API_TOKEN", "KGAT_proxyinjected000000000000000000")
import kagglesdk.kaggle_env as ke
import kagglesdk.kaggle_http_client as kh
ke._env_to_endpoint[ke.KaggleEnv.PROD] = "https://www.kaggle.com"
kh.KaggleHttpClient._get_request_url = lambda self, s, r: f"https://www.kaggle.com/api/v1/{s}/{r}"
from kaggle.api.kaggle_api_extended import KaggleApi
KaggleApi._introspect_token = lambda self, tok: os.environ.get("KAGGLE_USERNAME", "me")
from kaggle.cli import main
sys.exit(main())
