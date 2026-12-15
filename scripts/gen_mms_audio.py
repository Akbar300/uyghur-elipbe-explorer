"""Generates local voice (MMS-TTS Uyghur, same model as the app's voice, CC BY-NC) for Learning Path items with no recording.
Stopgap until Anadil recordings exist. Writes audio/mms/*.mp3, sets item['a'], and writes data/anadil_needed_path.csv for later.
Run from repo root: python3 scripts/gen_mms_audio.py"""
import json,hashlib,subprocess,os,csv,numpy as np,onnxruntime as ort
P='data/word_path.json'; d=json.load(open(P,encoding='utf-8')); items=d['items']
voice=json.load(open('voice/voice.json')); rate=voice['sampling_rate']
os.makedirs('audio/mms',exist_ok=True)
todo=[x for x in items if not x.get('a')]
slug=lambda u:hashlib.sha1(u.encode()).hexdigest()[:10]
json.dump([x['u'] for x in todo],open('/tmp/words.json','w'))
subprocess.run(['node','scripts/tok.mjs','/tmp/words.json','/tmp/tok.json'],check=True)
tok={t['u']:t['chunks'] for t in json.load(open('/tmp/tok.json'))}
sess=ort.InferenceSession('voice/model.onnx',providers=['CPUExecutionProvider'])
done=0
for x in todo:
    ch=tok[x['u']]
    if not ch or any(not c['ids'] for c in ch): continue
    parts=[np.zeros(int(rate*0.08),np.float32)]
    for i,c in enumerate(ch):
        ids=np.array([c['ids']],dtype=np.int64)
        w=sess.run(None,{'input_ids':ids,'attention_mask':np.ones_like(ids)})[0].reshape(-1)
        parts+= [w.astype(np.float32),np.zeros(int(rate*(c['pause'] if i<len(ch)-1 else 0.08)),np.float32)]
    a=np.concatenate(parts); pk=np.abs(a).max()
    if pk>0: a*=0.89/pk
    fn=f'audio/mms/{slug(x["u"])}.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0','-b:a','48k',fn],input=a.tobytes(),check=True)
    x['a']=fn; x['v']='mms'; done+=1
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
with open('data/anadil_needed_path.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f); w.writerow(['text','latin','english','group','type','current_voice'])
    for x in items:
        if x.get('v')=='mms' or not x.get('a'): w.writerow([x['u'],x.get('l',''),x['e'],x['g'],'sentence' if x.get('s') else 'word',x.get('v','none')])
print('generated',done,'of',len(todo))
