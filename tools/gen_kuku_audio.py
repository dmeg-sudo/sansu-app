# -*- coding: utf-8 -*-
# 九九のうた: Open JTalk の声 + オリジナルのリズム（著作権のある曲は使わない）
import os, math, struct, wave, subprocess, json, tempfile, shutil

DIC='/var/lib/mecab/dic/open-jtalk/naist-jdic'
VOICE='/tmp/jtalk/tohoku.htsvoice'
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'audio','kuku')
SR=22050
LINE_SEC=2.8   # 1行 = 4拍, 約86 BPM（おぼえやすい速さ）
INTRO_SEC=2.0

# 小学校でよく使う読み方
READ={
1:['いんいちがいち','いんにがに','いんさんがさん','いんしがし','いんごがご','いんろくがろく','いんなながなな','いんはちがはち','いんくがく'],
2:['にいちがに','ににんがし','にさんがろく','にしがはち','にごじゅう','にろくじゅうに','にななじゅうし','にはちじゅうろく','にくじゅうはち'],
3:['さんいちがさん','さんにがろく','さざんがく','さんしじゅうに','さんごじゅうご','さんろくじゅうはち','さんななにじゅういち','さんはちにじゅうし','さんくにじゅうなな'],
4:['しいちがし','しにがはち','しさんじゅうに','ししじゅうろく','しごにじゅう','しろくにじゅうし','しななにじゅうはち','しはちさんじゅうに','しくさんじゅうろく'],
5:['ごいちがご','ごにがじゅう','ごさんじゅうご','ごしにじゅう','ごごにじゅうご','ごろくさんじゅう','ごななさんじゅうご','ごはちよんじゅう','ごくよんじゅうご'],
6:['ろくいちがろく','ろくにがじゅうに','ろくさんじゅうはち','ろくしにじゅうし','ろくごさんじゅう','ろくろくさんじゅうろく','ろくななしじゅうに','ろくはちよんじゅうはち','ろくくごじゅうよ'],
7:['しちいちがしち','しちにじゅうし','しちさんにじゅういち','しちしにじゅうはち','しちごさんじゅうご','しちろくよんじゅうに','しちしちよんじゅうく','しちはちごじゅうろく','しちくろくじゅうさん'],
8:['はちいちがはち','はちにがじゅうろく','はちさんにじゅうし','はちしさんじゅうに','はちごよんじゅう','はちろくよんじゅうはち','はちななごじゅうろく','はっぱんろくじゅうし','はっくしちじゅうに'],
9:['くいちがく','くにがじゅうはち','くさんにじゅうなな','くしさんじゅうろく','くごよんじゅうご','くろくごじゅうよ','くななしじゅうさん','くはちしちじゅうに','くくはちじゅういち'],
}
# 長い行は少し間を入れて聞きやすく
TTS_HINT={
'はっぱんろくじゅうし':'はっぱん、ろくじゅうし',
'はっくしちじゅうに':'はっく、しちじゅうに',
'しちしちよんじゅうく':'しちしち、よんじゅうく',
'さんななにじゅういち':'さんなな、にじゅういち',
'ろくななしじゅうに':'ろくなな、しじゅうに',
}

def clamp(x):
    if x>32767: return 32767
    if x<-32767: return -32767
    return int(x)

def synth(freq, dur, vol=0.25, wave='sine', decay=True):
    n=int(SR*dur); out=[0.0]*n
    for i in range(n):
        t=i/SR
        env=(1.0-t/dur)**1.5 if decay else 1.0
        if env<0: env=0
        if wave=='sine':
            s=math.sin(2*math.pi*freq*t)
        elif wave=='tri':
            s=4*((t*freq)%1-0.5)
            s=s if s<1 else 2-s
            s=s*0.8
        elif wave=='click':
            s=math.sin(2*math.pi*freq*t)*math.exp(-t*40)
            env=1
        else:
            s=math.sin(2*math.pi*freq*t)+0.3*math.sin(2*math.pi*freq*2*t)
        # very light harmonic
        if wave in ('sine','pluck'):
            s=math.sin(2*math.pi*freq*t)+0.22*math.sin(2*math.pi*freq*2*t)
        out[i]=s*vol*env
    return out

def add(dst, src, at):
    i0=int(at*SR)
    for i,v in enumerate(src):
        j=i0+i
        if 0<=j<len(dst): dst[j]+=v

def backing(seconds, dan, which):
    """オリジナルの伴奏。段ごとに少し音が上がる。著作権曲は使わない。"""
    n=int(SR*seconds); buf=[0.0]*n
    bpm=60.0*4/seconds  # 4 beats in this many seconds
    beat=seconds/4.0
    # pentatonic-ish original motif; root rises slightly with 段
    root=196.0*(2**( (dan-1)/12.0 ))  # G3.. around
    # 4-beat motif: root, fifth, high, rest-chirp — changes with line number
    scale=[1, 9/8, 5/4, 3/2, 5/3, 2, 9/4, 5/2, 3]
    a=root*scale[(which-1)%len(scale)]
    notes=[(0, root, 0.22, beat*0.9), (beat, root*1.5, 0.18, beat*0.85),
           (beat*2, a, 0.28, beat*0.95)]
    for t,f,v,d in notes:
        add(buf, synth(f,d,v,'sine'), t)
        add(buf, synth(f*2,d*0.5,v*0.12,'sine'), t)
    # woodblock-like click on each beat
    for k in range(4):
        vol=0.22 if k%2==0 else 0.16
        add(buf, synth(1800 if k%2==0 else 2400, 0.06, vol, 'click'), k*beat)
    # soft thump on 1 and 3
    for k in (0,2):
        add(buf, synth(90, 0.12, 0.18, 'sine'), k*beat)
    return buf

def write_wav(path, buf):
    # soft limiter
    mx=max(1e-9, max(abs(x) for x in buf))
    gain=0.9/mx if mx>0.9 else 1.0
    with wave.open(path,'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', clamp(x*gain*32767)) for x in buf))

def tts(text, path, rate=1.0):
    cmd=['open_jtalk','-x',DIC,'-m',VOICE,'-ow',path,'-r',str(rate),'-fm','2.2','-a','0.52']
    p=subprocess.run(cmd, input=(text+'\n').encode('utf-8'), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode!=0 or not os.path.exists(path):
        raise RuntimeError('open_jtalk failed %s %s'%(text,p.stderr[:200]))

def wav_frames(path):
    with wave.open(path) as w:
        return w.getnframes(), w.getframerate(), w.getnchannels(), w.getsampwidth(), w.readframes(w.getnframes())

def load_mono(path, sr=SR):
    n,fr,ch,sw,data=wav_frames(path)
    if sw!=2: raise RuntimeError('bad width')
    samples=[struct.unpack_from('<h', data, i*2)[0]/32768.0 for i in range(n)]
    if ch==2:
        samples=[(samples[i]+samples[i+1])/2 for i in range(0,len(samples)-1,2)]
    if fr!=sr:
        # linear resample
        dur=len(samples)/fr; n2=int(dur*sr); out=[0.0]*n2
        for i in range(n2):
            x=i*fr/sr; j=int(x); f=x-j
            a=samples[j] if j<len(samples) else 0
            b=samples[j+1] if j+1<len(samples) else 0
            out[i]=a*(1-f)+b*f
        return out
    return samples

def fit_tts(text, max_sec):
    """声の長さを max_sec 以下に収める。"""
    tmp='/tmp/jtalk/line.wav'
    rate=1.05
    for _ in range(6):
        tts(text,tmp,rate)
        s=load_mono(tmp)
        dur=len(s)/SR
        if dur<=max_sec: return s,dur,rate
        rate=rate*(dur/max_sec)*1.04
        if rate>1.7: rate=1.7
    return s,dur,rate

def to_mp3(wav, mp3):
    subprocess.check_call(['ffmpeg','-y','-loglevel','error','-i',wav,'-codec:a','libmp3lame','-b:a','48k','-ac','1','-ar','22050',mp3])

def mix_line(text, dan, which, seconds, mp3):
    voice,vdur,rate=fit_tts(text, seconds-0.35)
    bed=backing(seconds, dan, which)
    # voice starts at 0.12s, volume a bit above music
    add(bed, [x*1.35 for x in voice], 0.12)
    wav='/tmp/jtalk/mix.wav'
    write_wav(wav, bed)
    to_mp3(wav, mp3)
    return vdur,rate

def main():
    os.makedirs(OUT, exist_ok=True)
    meta={}
    total=0
    for dan in range(1,10):
        meta[dan]=[]
        intro_txt='%sのだん'%(['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'][dan])
        v,vd,r=fit_tts(intro_txt, INTRO_SEC-0.3)
        bed=backing(INTRO_SEC, dan, 1)
        # brighter intro arpeggio
        for k,f in enumerate([1,5/4,3/2,2]):
            add(bed, synth(220*f, 0.28, 0.28,'sine'), 0.05+k*0.18)
        add(bed, [x*1.35 for x in v], 0.15)
        wav='/tmp/jtalk/mix.wav'; write_wav(wav,bed)
        ip=os.path.join(OUT,'d%d-intro.mp3'%dan); to_mp3(wav,ip)
        total+=os.path.getsize(ip)
        for i,rd in enumerate(READ[dan],1):
            txt=TTS_HINT.get(rd,rd)
            mp=os.path.join(OUT,'d%d-i%d.mp3'%(dan,i))
            vdur,rate=mix_line(txt,dan,i,LINE_SEC,mp)
            total+=os.path.getsize(mp)
            meta[dan].append({'i':i,'a':dan,'b':i,'ans':dan*i,'read':rd,'dur':LINE_SEC})
            print('d%s i%s %s %.2fs rate=%.2f %dKB'%(dan,i,rd,vdur,rate,os.path.getsize(mp)//1024))
    print('TOTAL',total//1024,'KB')
    # js data
    js_path=os.path.join(os.path.dirname(OUT),'..','kuku.js') if False else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'kuku.js')
    # write kuku.js with readings
    lines=[]
    lines.append("// 九九の読み（小学校でよく使う言い方）と音声の長さ")
    lines.append("var KUKU_SEC="+str(LINE_SEC)+",KUKU_INTRO="+str(INTRO_SEC)+";")
    lines.append("var KUKU="+json.dumps(meta,ensure_ascii=False,separators=(',',':'))+";")
    open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'kuku.js'),'w').write('\n'.join(lines)+'\n')

if __name__=='__main__':
    main()
