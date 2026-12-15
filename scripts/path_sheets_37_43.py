"""Imports Word Cards 37-43. Uyghur typed from the Latin captions (Gemini garbled some vowels)."""
import json,glob,os,urllib.request
from PIL import Image
D=json.load(open('/home/claude/anatil-studio/src/dictionary_audio.json',encoding='utf-8'))
def audio(u):
    rel=D.get(u)
    if not rel: return None
    fn='audio/dict/'+rel.split('/')[-1]
    if not os.path.exists(fn): open(fn,'wb').write(urllib.request.urlopen('https://raw.githubusercontent.com/gheyret/uyghur-dictionary/main/'+rel,timeout=30).read())
    return fn
L='letters'
S={'10c738a0':('A',[('ئالما','alma','Apple',L),('ئەنجۈر','enjür','Fig',L),('بېلىق','beliq','Fish',L),('پاختا','paxta','Cotton',L),('تاغ','tagh','Mountain',L),
('جىگدە','jigde','Oleaster',L),('چۈجە','chüje','Chick',L),('خوراز','xoraz','Rooster',L),('دوپپا','doppa','Doppa',L),('رەسىم','resim','Picture',L),
('زىرا‌پە','zirape','Giraffe',L),('ژۇرنال','zhurnal','Magazine',L),('سېۋەت','sewet','Basket',L),('شىر','shir','Lion',L),('غاز','ghaz','Goose',L),
('فىل','fil','Elephant',L),('قازان','qazan','Wok',L),('كېپىنەك','kepinek','Butterfly',L),('گۈل','gül','Flower',L),('قوڭغۇراق','qongghuraq','Bell',L)]),
'758cacba':('B',[('لەيلەك','leylek','Stork',L),('مۈشۈك','müshük','Cat',L),('نان','nan','Naan',L),('ھەسەل','hesel','Honey',L),('ئورمان','orman','Forest',L),
('ئۇچقۇچى','uchquchi','Pilot',L),('ئۆچكە','öchke','Goat',L),('ئۈزۈم','üzüm','Grapes',L),('ۋادى','wadi','Valley',L),('ئېلىپبە','elipbe','Alphabet',L),
('ئىت','it','Dog',L),('يۇلتۇز','yultuz','Star',L),('ئانار','anar','Pomegranate',L),('دۇتار','dutar','Dutar',L),('چەينەك','cheynek','Teapot',L),
('تاۋۇز','tawuz','Watermelon',L),('توشقان','toshqan','Rabbit',L),('تۆگە','töge','Camel',L),('تاشپاقا','tashpaqa','Tortoise',L),('قوي','qoy','Sheep',L)]),
'63514a2f':('C',[('ئېيىق','eyiq','Bear',L),('نەشپۈت','neshpüt','Pear',L),('گىلاس','gilas','Cherry',L),('بۈركۈت','bürküt','Eagle',L),None,
('قۇياش','quyash','Sun',L),('بۇلۇت','bulut','Cloud',L),('دەريا','derya','River',L),('دەرەخ','derex','Tree',L),('ئاي','ay','Moon',L),
('بۆلجۈرگەن','böljürgen','Strawberry',L),('قوناق','qonaq','Corn',L),('ئۆرۈك','örük','Apricot',L),('پەمىدۇر','pemidur','Tomato',L),('سەۋزە','sewze','Carrot',L),
('قېرىنداش','qerindash','Pencil',L),('كىتاب','kitab','Book',L),('سومكا','somka','Backpack',L),('بۆشۈك','böshük','Cradle',L),('گىلەم','gilem','Carpet',L)]),
'950b2f13':('Q',[('كىم','kim','Who','questions'),('نېمە','neme','What','questions'),('قەيەردە','qeyerde','Where','questions'),('قاچان','qachan','When','questions'),('نېمىشقا','nemishqa','Why','questions'),
('قانداق','qandaq','How','questions'),('قانچە','qanche','How many','questions'),('قايسى','qaysi','Which','questions'),('مەن','men','I / Me','questions'),('سەن','sen','You (informal)','questions'),
('سىز','siz','You (polite)','questions'),('ئۇ','u','He / She / It','questions'),('بىز','biz','We / Us','questions'),('ئۇلار','ular','They / Them','questions'),('بۇ','bu','This','questions'),
('ئاشۇ','ashu','That','questions'),('بۇلار','bular','These','questions'),None,('مېنىڭ','mening','My / Mine','questions'),('ھەممە','hemme','Everyone / All','questions')]),
'27f16d78':('P',[('ئىچىدە','ichide','Inside','position'),('ئۈستىدە','üstide','On top of','position'),('ئاستىدا','astida','Under','position'),('يېنىدا','yenida','Next to','position'),('ئارىسىدا','arisida','Between','position'),
('ئالدىدا','aldida','Front','position'),('ئارقىسىدا','arqisida','Behind','position'),('سىرتىدا','sirtida','Outside','position'),('سولدا','solda','Left','position'),('ئوڭدا','ongda','Right','position'),
('يۇقىرىدا','yuqirida','Up','position'),('تۆۋەندە','töwende','Down','position'),('يېقىن','yeqin','Near','position'),('يىراق','yiraq','Far','position'),('ئوتتۇرىسىدا','otturisida','In the middle','position'),
None,('ئەتراپىدا','etrapida','Around','position'),('قارشىسىدا','qarshisida','Opposite','position'),('بۇلۇڭدا','bulungida','Corner','position'),None]),
'915a3ff5':('F',[('سېتىۋېلىش','setiwelish','Buy','actions'),('سېتىش','setish','Sell','actions'),('تېلېفون قىلىش','telefon qilish','Call','actions'),('ساقلاش','saqlash','Wait','actions'),('ياردەم بېرىش','yardem berish','Help','actions'),
('سوراش','sorash','Ask','actions'),('جاۋاب بېرىش','jawab berish','Answer','actions'),('ئويلاش','oylash','Think','actions'),('ياخشى كۆرۈش','yaxshi körüsh','Love','actions'),('يىغلاش','yighlash','Cry','actions'),
('كۈلۈش','külüsh','Laugh','actions'),('ناخشا ئېيتىش','naxsha eytish','Sing','actions'),('ئۇسسۇل ئويناش','ussul oynash','Dance','actions'),('رەسىم سىزىش','resim sizish','Draw','actions'),('سۈزۈش','süzüsh','Swim','actions'),
('سەكرەش','sekresh','Jump','actions'),('يامىشىش','yamishish','Climb','actions'),('كۆتۈرۈش','kötürüsh','Carry','actions'),('كېسىش','kesish','Cut','actions'),('سۈپۈرۈش','süpürüsh','Sweep','actions')]),
'cc26e77e':('W',[('قۇياشلىق','quyashliq','Sunny','weather'),('بۇلۇتلۇق','bulutluq','Cloudy','weather'),('شاماللىق','shamalliq','Windy','weather'),('بورانلىق','boranliq','Stormy','weather'),('قارلىق','qarliq','Snowy','weather'),
('تۇمانلىق','tumanliq','Foggy','weather'),('يامغۇرلۇق','yamghurluq','Rainy','weather'),('چارچىغان','charchighan','Tired','feelings'),('ئاچ قالغان','ach qalghan','Hungry','feelings'),('ئۇسسىغان','ussighan','Thirsty','feelings'),
('ئاچچىقلانغان','achchiqlanghan','Angry','feelings'),('قورققان','qorqqan','Scared','feelings'),('ھەيران قالغان','heyran qalghan','Surprised','feelings'),('ئاغرىغان','aghrighan','Sick','feelings'),('ئۇيقۇسى كەلگەن','uyqusi kelgen','Sleepy','feelings'),
('پەخىرلەنگەن','pexirlengen','Proud','feelings'),('تارتىنچاق','tartinchaq','Shy','feelings'),None,None,('خاتىرجەم','xatirjem','Calm','feelings')])}
P='data/word_path.json'; d=json.load(open(P,encoding='utf-8')); items=d['items']
for g,n,i in [('questions','Questions & pronouns','❓'),('position','Where is it?','📍'),('weather','Weather','🌦️')]: d['groups'].setdefault(g,{'n':n,'i':i})
byu={x['u']:x for x in items}; bye={}
for x in items:
    if not x.get('s'): bye.setdefault(x['e'].lower(),x)
add=setp=skip=0; na=[]
for k,(pre,rows) in S.items():
    im=Image.open(glob.glob(f'/tmp/claude-tool-results/*/*{k}.jpg')[0]).convert('RGB'); sc=im.size[0]/2212
    for idx,r in enumerate(rows):
        if r is None: continue
        u,l,e,g=r; row,col=divmod(idx,5); slug=f'{pre.lower()}-{idx}'
        x0=(205+411.4*col)*sc; y0=(240+358.5*row)*sc; w=160*sc
        it=byu.get(u) or bye.get(e.lower())
        if it and it.get('p'): skip+=1; continue
        im.crop((int(x0),int(y0),int(x0+w),int(y0+w))).resize((256,256),Image.LANCZOS).save(f'assets/words/{slug}.webp',quality=88)
        if it: it['p']=slug; it.pop('m',None); setp+=1
        else:
            it={'u':u,'e':e,'g':g,'l':l,'p':slug}; a=audio(u)
            if a: it['a']=a
            items.append(it); byu[u]=it; bye.setdefault(e.lower(),it); add+=1
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('added',add,'pictures set',setp,'skipped (already had picture)',skip)
