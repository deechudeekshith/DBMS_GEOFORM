import urllib.request
import json
import traceback

try:
    data={'farmer': {'name': 'Rajesh Kumar', 'phone': '9876543210', 'email': 'rajesh@example.com'}, 'points': [[77.1025, 28.7041], [77.1025, 28.7051], [77.1035, 28.7051], [77.1035, 28.7041]]}
    req = urllib.request.Request('http://127.0.0.1:8000/api/onboarding', data=json.dumps(data).encode('utf-8'), headers={'Content-Type': 'application/json'})
    response = urllib.request.urlopen(req, timeout=30)
    print("SUCCESS!")
    print(response.read().decode())
except Exception as e:
    print("ERROR:")
    traceback.print_exc()
    if hasattr(e, 'read'):
        print(e.read().decode())
