"""Build the site's local data and the deterministic public archive. Python 3.10+, no network."""
from pathlib import Path
import csv
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ZIP = ROOT / 'downloads/student-misconceptions-v1.0.0.zip'

def read(name):
    with (ROOT / name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def table(name):
    return read(f'data/{name}.csv')

def site_data():
    content = {}
    for label, name in [('catalogue','evidence'), ('trees','plant_tree_history'), ('items','timss_leaders')]:
        rows = table(name)
        content[label] = [list(rows[0]), *[list(r.values()) for r in rows]]
    content.update(garden=table('plant_garden_match'), reasons=table('plant_japan_reasons'),
                   terms=table('plant_japan_lion_terms'), keys=table('timss_items'),
                   equation=[r for r in table('timss_responses') if r['item_code']=='M031317' and r['system']=='USA'])
    data = json.dumps(content, ensure_ascii=False, separators=(',',':')).replace('<',r'\u003c')
    return ('window.STUDY='+data+';\n').encode()

def release():
    files = ['assets/tree.webp','inventory.csv','README.md','CODEBOOK.md','METHODS.md','CITATION.cff','RIGHTS.md']
    files.extend('data/'+row['file'] for row in read('inventory.csv'))
    payload = {name:(ROOT/name).read_bytes() for name in sorted(files)}
    sums = ''.join(hashlib.sha256(blob).hexdigest()+'  '+name+'\n' for name,blob in payload.items())
    payload['SHA256SUMS.txt'] = sums.encode()
    return payload

def build():
    (ROOT/'assets/data.js').write_bytes(site_data())
    payload = release()
    ZIP.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(ZIP,'w') as z:
        for name,body in payload.items():
            info=zipfile.ZipInfo(name, (2026,12,17,0,0,0))
            info.create_system=3
            info.external_attr=0o100644 << 16
            z.writestr(info,body,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    print(ZIP.name,hashlib.sha256(ZIP.read_bytes()).hexdigest())

if __name__=='__main__':
    build()
