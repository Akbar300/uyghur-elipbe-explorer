"""Adds Gemini-style pictures + the missing numbers to data/word_path.json (run from the repo root)."""
import json,re,os,urllib.request
D=json.load(open('/home/claude/anatil-studio/src/dictionary_audio.json',encoding='utf-8'))
P='data/word_path.json'; d=json.load(open(P,encoding='utf-8')); items=d['items']
COL={'Red':'red','Blue':'blue','Yellow':'yellow','Green':'green','White':'white','Black':'black','Orange':'orange','Purple':'purple','Pink':'pink','Brown':'brown','Gray':'gray','Gold':'gold'}
have={x['u'] for x in items}
NEW=[('ئوتتۇز','Thirty (30)',30),('قىرىق','Forty (40)',40),('ئاتمىش','Sixty (60)',60),('يەتمىش','Seventy (70)',70),('سەكسەن','Eighty (80)',80),('توقسان','Ninety (90)',90),('مىڭ','One Thousand (1000)',1000)]
for u,e,n in NEW:
    if u not in have: items.append({'u':u,'e':e,'g':'numbers'})
for x in items:
    if x['g']=='numbers':
        n=int(re.search(r'\((\d+)\)',x['e']).group(1)); x['n']=n; x['p']='n-%d'%n; x.pop('m',None)
        if not x.get('a') and D.get(x['u']):
            rel=D[x['u']]; fn='audio/dict/'+rel.split('/')[-1]
            if not os.path.exists(fn): open(fn,'wb').write(urllib.request.urlopen('https://raw.githubusercontent.com/gheyret/uyghur-dictionary/main/'+rel,timeout=30).read())
            x['a']=fn
    if x['g']=='colors' and x['e'] in COL: x['p']='c-'+COL[x['e']]; x.pop('m',None)
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print([(x['u'],x['e'],x.get('p'),bool(x.get('a'))) for x in items if x['g'] in('numbers','colors')])
