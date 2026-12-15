"""Cuts the user's Gemini word-card sheets (Drive) into tiles and updates data/word_path.json. Run from repo root.
Sheets are passed as paths: NUM (Numbers & Shapes), CLR (Clothing & Colors), TREE (Stickers 161-180)."""
import json,sys,os,urllib.request
from PIL import Image
NUM,CLR,TREE=sys.argv[1:4]
S=2336/2212
def tile(im,r,c):
    x=(205+411.4*c)*S; y=(240+358.5*r)*S; w=160*S
    return im.crop((int(x),int(y),int(x+w),int(y+w))).resize((256,256),Image.LANCZOS)
def save(t,name): t.convert('RGB').save(f'assets/words/{name}.webp',quality=88)
n=Image.open(NUM).convert('RGB'); c=Image.open(CLR).convert('RGB')
for i in range(5): save(tile(n,0,i),f'n-{i+1}'); save(tile(n,1,i),f'n-{i+6}')
save(tile(n,2,0),'n-0'); save(tile(n,2,1),'n-20'); save(tile(n,2,2),'n-1000')
for k,(r,cc) in enumerate([(2,3),(2,4),(3,0),(3,1),(3,2),(3,3),(3,4)]):
    save(tile(n,r,cc) if False else tile(n,*[(2,3),(2,4),(3,0),(3,1),(3,2),(3,3),(3,4)][k]),['s-circle','s-triangle','s-square','s-rect','s-line','s-dot','s-shapes'][k])
for name,(r,cc) in {'red':(2,1),'blue':(2,2),'green':(2,3),'yellow':(2,4),'white':(3,0),'black':(3,1),'purple':(3,2),'pink':(3,3),'gold':(3,4)}.items(): save(tile(c,r,cc),'c-'+name)
t=Image.open(TREE).convert('RGB'); sc=t.size[0]/1659
save(t.crop((int(99*sc),int(1372*sc),int(410*sc),int(1684*sc))).resize((256,256),Image.LANCZOS),'w-tree')

P='data/word_path.json'; d=json.load(open(P,encoding='utf-8')); items=d['items']
D=json.load(open('/home/claude/anatil-studio/src/dictionary_audio.json',encoding='utf-8'))
def audio(u):
    rel=D.get(u)
    if not rel: return None
    fn='audio/dict/'+rel.split('/')[-1]
    if not os.path.exists(fn): open(fn,'wb').write(urllib.request.urlopen('https://raw.githubusercontent.com/gheyret/uyghur-dictionary/main/'+rel,timeout=30).read())
    return fn
d['groups'].setdefault('shapes',{'n':'Shapes','i':'🔷'}); d['groups'].setdefault('days',{'n':'Days of the week','i':'📅'})
have={x['u'] for x in items}
def add(**k):
    if k['u'] in have: return
    a=audio(k['u']);
    if a: k['a']=a
    items.append(k); have.add(k['u'])
add(u='نۆل',e='Zero (0)',g='numbers',n=0,p='n-0',l='nöl')
for u,e,p in [('چەمبەر','Circle','s-circle'),('ئۈچبۇلۇڭ','Triangle','s-triangle'),('كۋادرات','Square','s-square'),('تىك تۆتبۇلۇڭ','Rectangle','s-rect'),('سىزىق','Line','s-line'),('نۇقتا','Dot','s-dot'),('شەكىل','Shapes','s-shapes')]: add(u=u,e=e,g='shapes',p=p)
for u,e in [('دۈشەنبە','Monday'),('سەيشەنبە','Tuesday'),('چارشەنبە','Wednesday'),('پەيشەنبە','Thursday'),('جۈمە','Friday'),('شەنبە','Saturday'),('يەكشەنبە','Sunday')]: add(u=u,e=e,g='days',m='📅')
add(u='دەرەخ',e='Tree',g='nature',p='w-tree')
for x in items:
    if x['g']=='numbers' and x.get('n') in (0,20,1000) or x['g']=='numbers' and 1<=x.get('n',99)<=10: x['p']='n-%d'%x['n']
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(items))
