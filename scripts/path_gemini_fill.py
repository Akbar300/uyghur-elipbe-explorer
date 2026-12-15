"""Cuts Drive sheets (word-card 5x4, sticker 4x5 + gapfill) into assets/words and assigns them to word_path.json items."""
import json,glob
from PIL import Image
def f(k): return Image.open(glob.glob(f'/tmp/claude-tool-results/*/*{k}.jpg')[0]).convert('RGB')
WC={'fam':'3a7458b1','food1':'5284e0f5','food16':'1a9ff8a2','an3':'30ff990f','an19':'d288fc0d','nat4':'7bc8c7a9','home5':'3c022619','sch12':'abc81b45','pl13':'4c17e361'}
S=2336/2212
def wc(k,r,c):
    im=f(WC[k]); x=(205+411.4*c)*S; y=(240+358.5*r)*S; w=160*S
    return im.crop((int(x),int(y),int(x+w),int(y+w)))
def gap(i):
    im=f('73f632f8'); s=im.size[0]/1659; r,c=divmod(i-21,4)
    x=(86+383*c)*s; y=(121+413.5*r)*s; w=339*s
    return im.crop((int(x),int(y),int(x+w),int(y+w)))
cal=Image.open('/mnt/user-data/uploads/a0ae5901-image.png').convert('RGB')
def sticker(i):
    s=cal.size[0]/1659; r,c=divmod(i-1,4); x=(68+390.5*c)*s; y=(98+417*r)*s; w=350*s
    return cal.crop((int(x),int(y),int(x+w),int(y+w)))
M={ # english -> (slug, image)
'Mom / Mother':('mom',wc('fam',0,1)),'Dad / Father':('dad',wc('fam',0,0)),'Grandpa':('grandpa',wc('fam',0,2)),'Grandma':('grandma',wc('fam',0,3)),
'Older Brother':('olderbro',wc('fam',0,4)),'Older Sister':('oldersis',wc('fam',1,0)),'Younger Brother':('youngerbro',wc('fam',1,1)),'Younger Sister':('youngersis',wc('fam',1,2)),
'Child / Kid':('child',wc('fam',1,3)),'Friend':('friend',wc('fam',1,4)),'Teacher':('teacher',wc('fam',2,2)),'Student':('student',wc('fam',2,3)),'Family':('family',gap(22)),
'Naan Bread':('naan',wc('food16',0,3)),'Apple':('apple',wc('food1',0,4)),'Watermelon':('watermelon',wc('food1',0,3)),'Milk':('milk',wc('food1',2,2)),'Tea':('tea',wc('food1',0,0)),
'Honey':('honey',wc('food1',2,0)),'Nectar / Honey':('honey',wc('food1',2,0)),'Pear':('pear',wc('food1',1,3)),'Peach':('peach',wc('food1',1,1)),'Sugar':('sugar',wc('food16',2,0)),
'Hami Melon':('hami',gap(38)),'Apricot':('apricot',gap(39)),'Garlic':('garlic',gap(40)),
'Horse':('horse',wc('an3',0,0)),'Bird':('bird',wc('an3',0,1)),'Sheep':('sheep',wc('an3',1,1)),'Rabbit':('rabbit',wc('an3',2,1)),'Cat':('cat',wc('an3',2,2)),'Dog':('dog',wc('an3',2,3)),
'Fish':('fish',wc('an3',2,4)),'Butterfly':('butterfly',wc('an3',3,0)),'Lion':('lion',wc('an3',3,2)),'Bear':('bear',wc('an19',2,0)),'Tiger':('tiger',wc('an19',2,1)),
'Elephant':('elephant',wc('an19',2,2)),'Monkey':('monkey',wc('an19',2,3)),'Turtle':('turtle',wc('an19',2,4)),'Spider':('spider',wc('an19',3,4)),'Baby Goat':('kid',gap(23)),
'Moon':('moon',wc('nat4',0,1)),'Rain':('rain',wc('nat4',2,0)),'Snow':('snow',wc('nat4',2,1)),'Garden / Orchard':('orchard',wc('home5',1,4)),'Leaf':('leaf',wc('pl13',1,2)),'Seed':('seed',wc('pl13',1,4)),
'Mountain Pass':('pass',gap(24)),'Bird Nest':('nest',gap(25)),'Volcano':('volcano',gap(26)),'Dawn / Early Morning':('dawn',gap(27)),'Map':('map',gap(28)),
'Teacher / Master':('teacher',wc('fam',2,2)),'Backpack / Bag':('backpack',wc('sch12',1,2)),'Chair':('chair',gap(29)),'Bed':('bed',gap(30)),'Quilt / Blanket':('quilt',gap(31)),
'Lightbulb':('bulb',gap(32)),'Courtyard Gate':('gate',gap(33)),'Airplane':('plane',gap(34)),'Naghra Drum':('drum',gap(35)),'Alphabet':('alphabet',gap(36)),'Calligraphy':('callig',gap(37))}
for e,(sl,im) in M.items(): im.resize((256,256),Image.LANCZOS).save(f'assets/words/w-{sl}.webp',quality=88)
for i,n in enumerate(['mon','tue','wed','thu','fri','sat','sun'],1): sticker(i).resize((256,256),Image.LANCZOS).save(f'assets/words/d-{n}.webp',quality=88)
numpos={11:8,12:9,30:10,40:11,50:12,60:13,70:14,80:15,90:16,100:17}
for n,i in numpos.items(): sticker(i).resize((256,256),Image.LANCZOS).save(f'assets/words/n-{n}.webp',quality=88)
P='data/word_path.json'; d=json.load(open(P,encoding='utf-8')); cnt=0
days=dict(zip(['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],['mon','tue','wed','thu','fri','sat','sun']))
for x in d['items']:
    if x['e'] in days: x['p']='d-'+days[x['e']]; x.pop('m',None); cnt+=1
    elif x['e'] in M and not x.get('p'): x['p']='w-'+M[x['e']][0]; cnt+=1
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(cnt, sum(1 for x in d['items'] if not x.get('p') and not x.get('s') and x['g']!='letters'))
