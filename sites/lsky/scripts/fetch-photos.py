# 截图实例用的照片：按 photo-sources.json 的来源（维基共享资源，CC0）下载 1920 宽的版本。用法：python3 -I scripts/fetch-photos.py <列出 File: 链接的 Markdown> <输出目录>
import json, re, sys, time, urllib.parse, urllib.request
src, out = sys.argv[1], sys.argv[2]
UA = 'SparkStudioSiteShots/1.0 (product website screenshots)'
titles = ['File:' + urllib.parse.unquote(m) for m in re.findall(r'commons\.wikimedia\.org/wiki/File:([^)\s]+)\)', open(src).read())]
def get(url):
    for i in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60).read()
        except Exception as e:
            time.sleep(3 * (i + 1)); err = e
    raise err
rows = []
for chunk in [titles[i:i + 10] for i in range(0, len(titles), 10)]:
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'titles': '|'.join(chunk), 'iiprop': 'url|extmetadata', 'iiurlwidth': 1920})
    data = json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))
    for p in data['query']['pages'].values():
        if 'imageinfo' not in p:
            print('missing', p['title']); continue
        ii = p['imageinfo'][0]
        lic = ii['extmetadata'].get('LicenseShortName', {}).get('value', '')
        if 'CC0' not in lic:
            print('skip', p['title'], lic); continue
        n = len(rows) + 1
        open(f'{out}/{n:02d}.jpg', 'wb').write(get(ii['thumburl']))
        rows.append({'file': f'{n:02d}.jpg', 'title': p['title'], 'license': lic, 'url': ii['descriptionurl']})
        time.sleep(0.5)
json.dump(rows, open(f'{out}/sources.json', 'w'), ensure_ascii=False, indent=1)
print(len(rows))
