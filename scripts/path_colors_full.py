"""Cuts the 20-color Gemini sheet (arg1) into assets/words/c-*.webp and adds extra colors. Run from repo root."""
import json,sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); s=im.size[0]/1659
names=[['red','blue','green','yellow','orange'],['purple','pink','brown','black','white'],['gray','gold','silver','turquoise','navy'],['skyblue','olive','violet','beige','crimson']]
for r,row in enumerate(names):
    for c,n in enumerate(row):
        if n=='violet': continue
        x=(68+310.5*c+33)*s; y=(270+474.5*r+55)*s; w=205*s
        im.crop((int(x),int(y),int(x+w),int(y+w))).resize((256,256),Image.LANCZOS).save(f'assets/words/c-{n}.webp',quality=88)
P='data/word_path.json'; d=json.load(open(P,encoding='utf-8')); have={x['u'] for x in d['items']}
for u,e,p in [('كۈمۈش رەڭ','Silver','silver'),('پىرۇزە رەڭ','Turquoise','turquoise'),('توق كۆك','Navy Blue','navy'),('ھاۋا كۆك','Sky Blue','skyblue'),('زەيتۇن رەڭ','Olive Green','olive'),('سۈس قوڭۇر','Beige','beige'),('توق قىزىل','Crimson','crimson')]:
    if u not in have: d['items'].append({'u':u,'e':e,'g':'colors','p':'c-'+p})
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
