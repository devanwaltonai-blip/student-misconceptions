"""Verify release structure, displayed numerators, item ranks, checksums and local links."""
import collections
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re
from zipfile import ZipFile
from scripts.build import ROOT, ZIP, read, table, site_data, release

def eq(a,b,tol=.0051):
    assert abs(float(a)-float(b))<=tol,(a,b)

def unique(rows,*keys):
    keyset={tuple(r[k] for k in keys) for r in rows}
    assert len(keyset)==len(rows),keys
    return keyset

def inventory():
    files=read('inventory.csv')
    assert len(files)==42
    unique(files,'file')
    assert {f['file'] for f in files}=={f.name for f in (ROOT/'data').glob('*.csv')}
    for f in files:
        rows=read('data/'+f['file'])
        assert len(rows)==int(f['rows'])
        for r in rows:
            assert None not in r and None not in r.values()
            for v in r.values():
                if v.lstrip().startswith(('=','+','-','@')):
                    assert re.fullmatch('[+-]?[0-9.]+',v)
    rows=table('evidence')
    assert len(rows)==1384
    unique(rows,'id')
    assert len({r['domain'] for r in rows})==16
    labelled=collections.Counter(r['reference_year'] for r in rows)
    assert len(labelled)==78 and min(labelled)=='1781' and max(labelled)=='2025'
    for r in table('year_coverage'):
        assert labelled[r['year']]==int(r['catalogue_rows'])
    assert collections.Counter(r['source_id'] for r in rows)=={r['source_id']:int(r['rows']) for r in table('sources')}
    assert all(0<=float(r['percent'])<=100 for r in rows if r['percent'])
    assert len([r for r in rows if r['series_id']])==99
    print('Catalogue dates, sources, IDs and inventory passed.')

def plants():
    groups=table('plant_groups')
    known=unique(groups,'group_id')
    assert all((r['group_id'],) in known for r in table('plant_items'))
    trees=table('plant_tree_history')
    ids=unique(trees,'record_id')
    assert all((r['record_id'],) in ids for r in table('plant_japan_reasons'))
    baseline=[r for r in trees if r['in_tree']=='1']
    assert len(baseline)==71 and len({r['study'] for r in baseline})==31
    assert {r['group_id'] for r in baseline}=={r['group_id'] for r in groups if r['in_tree']=='1'}
    cells=table('plant_garden_cells')
    unique(cells,'site','sex','agegrade')
    assert sum(int(r['n']) for r in cells)==810
    for c in cells:
        eq(c['alive_pct'],100*int(c['alive_yes'])/int(c['n']),.0151)
    pairs=table('plant_garden_match')
    unique(pairs,'grade_band','site_1977')
    for r in pairs:
        ages={'G1','G2','G3'} if r['grade_band']=='Grades 1–3' else {'G4','G5','G6'}
        subset=[c for c in cells if c['agegrade'] in ages and r['site_1977'] in ('All',c['site'])]
        x,n,y,m,u=[int(r[k]) for k in ['yes_1977','n_1977','yes_2000','n_2000','unsure_2000']]
        assert (sum(int(c['alive_yes']) for c in subset),sum(int(c['n']) for c in subset))==(x,n)
        assert m==y+int(r['no_2000'])+u
        if r['site_1977']=='All':
            sub=[v for v in pairs if v['grade_band']==r['grade_band'] and v['site_1977']!='All']
            for k in ('n_2000','yes_2000','no_2000','unsure_2000'):
                assert int(r[k])==sum(int(v[k]) for v in sub)
        eq(r['yes_pct_1977'],100*x/n)
        eq(r['yes_pct_2000'],100*y/m)
        for key,ratio in [('change_pp',y/m),('decided_change_pp',y/(m-u)),('upper_change_pp',(y+u)/m)]:
            eq(r[key],100*(ratio-x/n))
    assert all(not r['tree_yes_n'] for r in table('plant_garden_okada_1988'))
    for r in table('plant_japan_lion_terms'):
        eq(r['per_100_paper_cases'],100*int(r['count'])/int(r['n']),.00051)
    for name in ('plant_japan_lion_scores','plant_japan_bird_scores','plant_japan_plants_2003'):
        for r in table(name):
            assert int(r['assigned_n'])==sum(int(v) for k,v in r.items() if re.search(r'_\d\d$',k))
    print('Plant joins, garden counts, uncertainty scenarios and Japanese samples passed.')

def assessments():
    by=collections.defaultdict(list)
    rows=table('timss_responses')
    unique(rows,'system','item_code','cycle','option')
    for r in rows:
        by[r['system'],r['item_code'],r['cycle']].append(r)
    assert len(by)==2396
    leaders={}
    for k,values in by.items():
        assert {r['option'] for r in values}==set('ABCD')
        assert sum(int(r['correct']) for r in values)==1
        assert sum(int(r['n_option']) for r in values)==int(values[0]['n_valid'])
        eq(sum(float(r['pct_valid']) for r in values),100,.00001)
        wrong=[r for r in values if r['correct']=='0']
        leaders[k]=max(wrong,key=lambda r:float(r['pct_valid']))
        assert leaders[k]['wrong_rank']=='1'
    series=table('timss_leaders')
    unique(series,'system','item_code')
    for row in series:
        letters=[]
        for year in ('2003','2007','2011'):
            winner=leaders[row['system'],row['item_code'],year]
            assert row['lead_'+year]==winner['option']
            eq(row['pct_valid_'+year],winner['pct_valid'])
            letters.append(winner['option'])
        pattern='same throughout' if len(set(letters))==1 else 'middle differs' if letters[0]==letters[-1] else 'different endpoints'
        assert pattern==row['pattern']
    assert len(series)==793 and sum(r['pattern']=='same throughout' for r in series)==634
    print('All 2,396 item waves and 793 complete series passed.')

class LocalLinks(HTMLParser):
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        for key in ('href','src'):
            uri=a.get(key,'')
            if uri and not uri.startswith(('https://','#','http://')):
                assert (ROOT/urlsplit(uri).path).is_file(),uri

def files():
    assert (ROOT/'assets/data.js').read_bytes()==site_data()
    LocalLinks().feed((ROOT/'index.html').read_text(encoding='utf8'))
    with ZipFile(ZIP) as z:
        payload=release()
        assert not z.testzip() and sorted(z.namelist())==sorted(payload)
        for name,data in payload.items():
            assert z.read(name)==data,name
            if name.endswith('.md'):
                for ref in re.findall(r'\]\(([^)]+)\)',data.decode()):
                    if '://' not in ref and not ref.startswith('#'):
                        assert ref.split('#')[0] in payload,ref
    print('Browser data, local links, ZIP members and SHA-256 manifest passed.')

if __name__=='__main__':
    inventory()
    plants()
    assessments()
    files()
