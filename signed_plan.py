"""Accept only recent signed picks from the independent agent. No credentials sent."""
import base64,datetime as dt,json,pathlib,subprocess,tempfile,urllib.request
KEY="""-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAQlLy+dnwNXfxNqiyX3sGvm6lz5DG3Anuf8/7GjmewRY=
-----END PUBLIC KEY-----
"""
def verify(body,signature,cards,history):
    with tempfile.TemporaryDirectory() as d:
        p=pathlib.Path(d)
        (p/'key').write_text(KEY)
        (p/'data').write_bytes(body.encode())
        (p/'sig').write_bytes(base64.b64decode(signature,validate=True))
        subprocess.run(['openssl','pkeyutl','-verify','-rawin','-pubin','-inkey','key','-in','data','-sigfile','sig'],cwd=d,timeout=4,check=True,capture_output=True)
    item=json.loads(body)
    age=(dt.datetime.now(dt.timezone.utc).date()-dt.date.fromisoformat(item['day'])).days
    if not 0<=age<=1 or item['feature'] not in cards or item['feature'] in history[-4:] or item['focus'] not in ('hourly','form'):
        raise ValueError('stale or unsuitable')
    return item['feature'],item['focus']
def recommendation(cards,history):
    try:
        with urllib.request.urlopen('http://162.243.118.247/edition',timeout=6) as response:
            body,signature=json.loads(response.read(1024))
        return verify(body,signature,cards,history)
    except Exception as exc:
        print('Use independent CI fallback:',type(exc).__name__)
        return None
if __name__=='__main__':
    print('Verified agent recommendation:',recommendation(json.loads(pathlib.Path('public/lessons.json').read_text()),[]))
