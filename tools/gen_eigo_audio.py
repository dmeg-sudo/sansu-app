# -*- coding: utf-8 -*-
# English letter names, phonemes, "a, a, apple" phrases, and CVC words.
# espeak-ng (en-us+f3). Isolated /æ/ is silent in espeak, so clip the start of "ant".
# Stops use a short "buh"-style schwa then fade so they are not read as "bee".
import os, sys, math, subprocess, tempfile, shutil, struct, wave, array

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'audio', 'eigo')
VOICE = 'en-us+f3'
SPEED = '125'
SR = 22050
BITRATE = '48k'

# espeak phonemes that actually produce audio. Bare [[b]] / [[{]] are silent.
PHON = {
    'a': 'CLIP_ANT',          # /æ/
    'b': '[[b@]]',
    'c': '[[k@]]',            # /k/ as in cat
    'd': '[[d@]]',
    'e': '[[E:]]',            # /ɛ/
    'f': '[[fffff]]',
    'g': '[[g@]]',            # /g/ as in goat
    'h': '[[h@]]',
    'i': '[[I:]]',            # /ɪ/
    'j': '[[dZ@]]',
    'k': '[[k@]]',
    'l': '[[lll:]]',
    'm': '[[mmm:]]',
    'n': '[[nnn:]]',
    'o': '[[A:]]',            # American short o /ɑ/
    'p': '[[p@]]',
    'q': '[[kW@]]',
    'r': '[[rrr:]]',
    's': '[[ssss]]',
    't': '[[t@]]',
    'u': '[[V:]]',            # /ʌ/
    'v': '[[vvv]]',
    'w': '[[w@]]',
    'x': '[[ks]]',
    'y': '[[j@]]',
    'z': '[[zzz]]',
}

# fade-out after this many seconds (shorten the schwa on stops)
FADE = {
    'b': 0.28, 'c': 0.28, 'd': 0.28, 'g': 0.28, 'k': 0.28, 'p': 0.28, 't': 0.28,
    'h': 0.36, 'j': 0.40, 'w': 0.36, 'y': 0.36,
}

LETTERS = 'abcdefghijklmnopqrstuvwxyz'

WORDS = {
    'apple': 'apple', 'bear': 'bear', 'cat': 'cat', 'dog': 'dog', 'egg': 'egg',
    'fish': 'fish', 'goat': 'goat', 'hat': 'hat', 'insect': 'insect', 'jam': 'jam',
    'kite': 'kite', 'lion': 'lion', 'moon': 'moon', 'nut': 'nut', 'orange': 'orange',
    'pig': 'pig', 'queen': 'queen', 'rabbit': 'rabbit', 'sun': 'sun', 'tiger': 'tiger',
    'umbrella': 'umbrella', 'van': 'van', 'watermelon': 'watermelon', 'box': 'box',
    'yoyo': 'yo-yo', 'zebra': 'zebra',
    'bat': 'bat', 'mat': 'mat', 'rat': 'rat',
    'can': 'can', 'man': 'man', 'pan': 'pan', 'fan': 'fan',
    'dig': 'dig', 'wig': 'wig', 'big': 'big',
    'hop': 'hop', 'top': 'top', 'mop': 'mop', 'pop': 'pop',
    'bug': 'bug', 'hug': 'hug', 'mug': 'mug', 'rug': 'rug', 'jug': 'jug',
}

EX_WORD = {
    'a':'apple','b':'bear','c':'cat','d':'dog','e':'egg','f':'fish','g':'goat','h':'hat',
    'i':'insect','j':'jam','k':'kite','l':'lion','m':'moon','n':'nut','o':'orange','p':'pig',
    'q':'queen','r':'rabbit','s':'sun','t':'tiger','u':'umbrella','v':'van','w':'watermelon',
    'x':'box','y':'yoyo','z':'zebra'
}

def run(cmd):
    subprocess.check_call(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def espeak_wav(text, path):
    run(['espeak-ng','-v',VOICE,'-s',SPEED,'-p','58','-w',path,text])

def read_wav(path):
    w=wave.open(path,'rb')
    assert w.getnchannels()==1 and w.getsampwidth()==2
    sr=w.getframerate(); n=w.getnframes()
    s=array.array('h'); s.frombytes(w.readframes(n)); w.close()
    if sr!=SR:
        # rare; espeak is 22050
        pass
    return s, w.getframerate() if False else sr

def write_wav(path, samples, sr=SR):
    w=wave.open(path,'wb')
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(array.array('h', samples).tobytes()); w.close()

def rms(samples, a, b):
    if b<=a: return 0
    acc=0
    for i in range(a,b):
        acc+=samples[i]*samples[i]
    return math.sqrt(acc/float(b-a))

def trim_silence(samples, sr, thresh=400, pad=0.02):
    n=len(samples)
    if n==0: return samples
    # thresh on abs peak-ish
    start=0
    win=int(0.01*sr)
    while start+win<n and rms(samples,start,start+win)<thresh:
        start+=win
    end=n
    while end-win>start and rms(samples,end-win,end)<thresh:
        end-=win
    start=max(0, start-int(pad*sr))
    end=min(n, end+int(pad*sr))
    return samples[start:end]

def fade_out(samples, sr, keep):
    n=len(samples)
    keep_n=min(n, int(keep*sr))
    fade_n=int(0.07*sr)
    out=samples[:keep_n]
    # fade last fade_n
    if len(out)>fade_n:
        for i in range(fade_n):
            k=len(out)-fade_n+i
            out[k]=int(out[k]*(1.0-i/float(fade_n)))
    return out

def gain(samples, db):
    g=10**(db/20.0)
    out=array.array('h')
    for x in samples:
        y=int(x*g)
        if y>32767: y=32767
        if y<-32767: y=-32767
        out.append(y)
    return out

def silence(sr, sec):
    return array.array('h',[0]*int(sr*sec))

def concat(parts):
    out=array.array('h')
    for p in parts:
        out.extend(p)
    return out

def peak_norm(samples, target=0.89):
    peak=max(abs(x) for x in samples) or 1
    want=int(32767*target)
    if peak>=want: return samples
    return gain(samples, 20*math.log10(want/float(peak)))

def to_mp3(wav, mp3):
    # loudnorm + lame can SIGABRT on very short clips
    run(['ffmpeg','-y','-i',wav,'-ar',str(SR),'-ac','1','-b:a',BITRATE,mp3])

def clip_ant_ae(tmp):
    """Isolated /æ/ from the start of 'ant' (espeak [[{]] is silent)."""
    path=os.path.join(tmp,'ant.wav')
    espeak_wav('ant', path)
    s,sr=read_wav(path)
    s=trim_silence(s,sr,thresh=300,pad=0.01)
    # keep ~220ms of the opening vowel, fade before /n/
    keep=int(0.22*sr)
    s=s[:max(keep, int(0.12*sr))]
    s=fade_out(s,sr, len(s)/float(sr))
    # if too quiet, boost
    peak=max(abs(x) for x in s) or 1
    if peak<8000:
        s=gain(s, 20*math.log10(12000.0/peak))
    return s,sr

# Text that produces a held phoneme (pure [[r]] / [[rrr]] is silent in espeak-ng)
TEXT_SOUND={'r':'rrr','n':'nnn','q':'kwuh'}

def synth_sound(letter, tmp):
    ph=PHON[letter]
    if ph=='CLIP_ANT':
        return clip_ant_ae(tmp)
    path=os.path.join(tmp,'snd.wav')
    if letter in TEXT_SOUND:
        espeak_wav(TEXT_SOUND[letter], path)
        s,sr=read_wav(path)
        s=trim_silence(s,sr,thresh=180,pad=0.04)
        s=fade_out(s,sr, 0.45)
    else:
        espeak_wav(ph, path)
        s,sr=read_wav(path)
        s=trim_silence(s,sr,thresh=180,pad=0.04)
        if letter in FADE:
            s=fade_out(s,sr, FADE[letter])
    peak=max(abs(x) for x in s) or 1
    if peak<4000:
        s=gain(s, 20*math.log10(10000.0/peak))
    return s,sr

def synth_text(text, tmp, name='t.wav'):
    path=os.path.join(tmp,name)
    espeak_wav(text, path)
    s,sr=read_wav(path)
    s=trim_silence(s,sr,thresh=250,pad=0.03)
    return s,sr

def save_mp3(samples, sr, mp3, tmp, tag):
    samples=peak_norm(samples)
    wav=os.path.join(tmp,tag+'.wav')
    write_wav(wav, samples, sr)
    to_mp3(wav, mp3)
    # tiny files are suspicious
    if os.path.getsize(mp3)<400:
        raise SystemExit('too small: '+mp3)

def main():
    if os.path.exists(ROOT):
        shutil.rmtree(ROOT)
    os.makedirs(ROOT)
    tmp=tempfile.mkdtemp(prefix='eigo-')
    try:
        # letter names
        for L in LETTERS:
            s,sr=synth_text(L.upper(), tmp)
            save_mp3(s,sr,os.path.join(ROOT,'name-'+L+'.mp3'),tmp,'name-'+L)
            print('name',L, end=' ')
        print()
        # isolated sounds
        sounds={}
        for L in LETTERS:
            s,sr=synth_sound(L,tmp)
            sounds[L]=(s,sr)
            save_mp3(s,sr,os.path.join(ROOT,'snd-'+L+'.mp3'),tmp,'snd-'+L)
            print('snd',L, end=' ')
        print()
        # words
        word_s={}
        for slug,text in WORDS.items():
            s,sr=synth_text(text,tmp)
            word_s[slug]=(s,sr)
            save_mp3(s,sr,os.path.join(ROOT,'w-'+slug+'.mp3'),tmp,'w-'+slug)
            print('word',slug, end=' ')
        print()
        # phrases: sound, sound, word
        for L in LETTERS:
            slug=EX_WORD[L]
            gap=silence(SR, 0.22)
            gap2=silence(SR, 0.28)
            sa,sra=sounds[L]
            sw,srw=word_s[slug]
            s=concat([sa,gap,sa,gap2,sw])
            save_mp3(s,SR,os.path.join(ROOT,'ph-'+L+'.mp3'),tmp,'ph-'+L)
            print('ph',L, end=' ')
        print()
    finally:
        shutil.rmtree(tmp)
    # report size
    total=0
    n=0
    for fn in sorted(os.listdir(ROOT)):
        total+=os.path.getsize(os.path.join(ROOT,fn)); n+=1
    print('files',n,'bytes',total,'MB',round(total/1024.0/1024.0,2))

if __name__=='__main__':
    main()
