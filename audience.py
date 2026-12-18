"""Use public asset counts only. Downloads cannot establish unique visitors or sales."""
import json, os, urllib.request

def counts():
    repo = os.environ.get('GITHUB_REPOSITORY')
    if not repo:
        return None
    try:
        req = urllib.request.Request(f'https://api.github.com/repos/{repo}/releases',
                                    headers={'User-Agent':'SweepQuote-site-build'})
        with urllib.request.urlopen(req,timeout=12) as res:
            releases = json.load(res)
        assets = {a['name']:a['download_count'] for r in releases for a in r['assets']}
        return [int(assets['SweepQuote-Hourly-Rate.html']), int(assets['SweepQuote-Free-Form.html'])]
    except (OSError, ValueError, KeyError, TypeError):
        print('No complete download snapshot. Use balanced rotation.')
        return None

def focus(old,new,last):
    if old and new:
        hourly,form=[b-a for a,b in zip(old,new)]
        if min(hourly,form)>=0 and abs(hourly-form)>=5:
            return 'hourly' if hourly>form else 'form'
    return 'form' if last=='hourly' else 'hourly'

if __name__=='__main__':
    assert focus([1,2],[8,3],None)=='hourly'
    assert focus([1,2],[3,12],None)=='form'
    assert focus([1,2],[2,2],'hourly')=='form'
    assert focus([10,0],[0,2],'form')=='hourly'
    assert focus(None,None,'hourly')=='form'
