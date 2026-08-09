import urllib.request
import urllib.error
import json

url = 'http://127.0.0.1:8000/api/v1/auth/register'
payload = {
    'full_name': 'Pavi',
    'email': 'pavithran.n2006@gmail.com',
    'password': 'pavi@12',
    'target_role': 'Software Engineer',
    'education': ''
}
data = json.dumps(payload).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})

try:
    resp = urllib.request.urlopen(req)
    print('status', resp.status)
    print(resp.read().decode())
except urllib.error.HTTPError as e:
    print('status', e.code)
    print(e.read().decode())
except Exception as exc:
    print('error', exc)
