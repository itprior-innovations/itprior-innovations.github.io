import numpy as np
sr=44100
bpm=76.0
bar=4*60.0/bpm          # seconds per bar
T=8*bar                 # 8 bars, seamless
N=int(sr*T)
t=np.arange(N)/sr
out=np.zeros(N)

def mf(m): return 440.0*2**((m-69)/12)  # midi->freq

def adsr_note(freq,start,dur,vol,kind='key'):
    i0=int(start*sr); i1=min(N,int((start+dur)*sr))
    if i0>=N: return
    tt=np.arange(i1-i0)/sr
    # soft rhodes-ish: fundamental + 2 harmonics, decaying
    env=(1-np.exp(-tt/0.008))*np.exp(-tt/0.9)
    sig=np.sin(2*np.pi*freq*tt)+0.35*np.sin(2*np.pi*2*freq*tt)*np.exp(-tt/0.4)+0.12*np.sin(2*np.pi*3*freq*tt)*np.exp(-tt/0.25)
    out[i0:i1]+=vol*env*sig

def bass_note(freq,start,dur,vol):
    i0=int(start*sr); i1=min(N,int((start+dur)*sr))
    tt=np.arange(i1-i0)/sr
    env=(1-np.exp(-tt/0.02))*np.exp(-tt/1.4)
    sig=np.sin(2*np.pi*freq*tt)+0.15*np.sin(2*np.pi*freq*2*tt)
    out[i0:i1]+=vol*env*sig

# progression: Cmaj7, Am7, Fmaj7, G7 (midi voicings)
chords=[[64,67,71,74],[60,64,67,71],[57,60,64,67],[59,62,65,69]]
roots=[36,45,41,43]  # C2 A1 F2 G2-ish (C2=36, A1=33 -> use 33? keep: C2=36,A1=33,F1=29? ) fix below
roots=[36,33,29,31]  # C2, A1, F1, G1
for rep in range(2):
    for c in range(4):
        b=(rep*4+c)*bar
        # keys: chord stab on beat 1, softer restab on beat 3.5 (swing)
        for j,m in enumerate(chords[c]):
            adsr_note(mf(m),b+j*0.03,bar*0.9,0.11)
            adsr_note(mf(m),b+bar*0.62+j*0.02,bar*0.3,0.05)
        bass_note(mf(roots[c]+12),b,bar*0.85,0.16)
        bass_note(mf(roots[c]+12),b+bar*0.62,bar*0.3,0.10)

# sparse pentatonic melody (C D E G A), bars 2,4,6,8
mel=[(1,76,0.5),(1,79,0.75),(3,81,0.0),(3,79,0.6),(5,84,0.25),(5,81,0.7),(7,79,0.0),(7,76,0.5),(7,74,0.75)]
for bar_i,m,frac in mel:
    adsr_note(mf(m),bar_i*bar+frac*bar*0.5,bar*0.5,0.055)

# vinyl crackle: sparse impulses + hiss, loop-crossfaded
rng=np.random.default_rng(7)
crackle=(rng.random(N)<0.0006).astype(float)*rng.uniform(0.1,0.5,N)*rng.choice([-1,1],N)
hiss=rng.normal(0,0.006,N)
# lowpass hiss via simple one-pole
alpha=0.08
lp=np.zeros(N); acc=0.0
for i in range(N):
    acc+=alpha*(hiss[i]-acc); lp[i]=acc
noise=crackle+lp
# seamless: crossfade noise tail into head
xf=int(0.08*sr)
noise[:xf]=noise[:xf]*np.linspace(0,1,xf)+noise[-xf:]*np.linspace(1,0,xf)
noise[-xf:]=0
out+=noise*0.5

# brushed hats on 2 & 4 + swung 8ths
def hat(start,vol):
    i0=int(start*sr); dur=0.045; i1=min(N,i0+int(dur*sr))
    tt=np.arange(i1-i0)/sr
    n=rng.normal(0,1,i1-i0)*np.exp(-tt/0.012)
    # highpass-ish: difference
    n=np.diff(n,prepend=n[0])
    out[i0:i1]+=vol*n
for bar_i in range(8):
    b=bar_i*bar
    hat(b+1*60/bpm,0.05); hat(b+3*60/bpm,0.05)          # beats 2 & 4
    hat(b+0.5*60/bpm,0.02); hat(b+2.66*60/bpm,0.025)    # swung offbeats

# master: gentle saturation + warmth (one-pole lowpass)
out=np.tanh(out*1.1)
a2=0.25; acc=0.0
for i in range(N):
    acc+=a2*(out[i]-acc); out[i]=acc
out/=max(1e-9,np.max(np.abs(out))/0.89)
import wave,struct
w=wave.open('/downloads/rym_audio/ramen-lofi-loop.wav','wb')
w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
w.writeframes((out*32767).astype('<i2').tobytes())
w.close()
print('seconds:',N/sr,'peak:',float(np.max(np.abs(out))))
