import urllib.request

for url in [
    'http://127.0.0.1:8000/api/v1/health',
    'http://127.0.0.1:8000/docs',
]:
    try:
        with urllib.request.urlopen(url, timeout=5) as resp:
            print(url, '->', resp.status)
    except Exception as exc:
        print(url, 'ERROR', type(exc).__name__, exc)
