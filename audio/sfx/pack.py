import wave,array,math,json,os,subprocess
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
keys=['click','swap','shot','zap','jet','metal','glass','stone','boom','collapse']
cuts={}
def write(name,samples):
 with wave.open(name,'wb') as f:
  f.setparams((1,2,44100,0,'NONE','none'))
  f.writeframes(samples.tobytes())
mix=array.array('h')
for key in keys:
 with wave.open(key+'.wav','rb') as f:
  assert f.getnchannels()==2 and f.getframerate()==44100 and f.getsampwidth()==2
  stereo=array.array('h',f.readframes(f.getnframes()))
 samples=[(a+b)/2 for a,b in zip(stereo[::2],stereo[1::2])]
 peak=max(map(abs,samples))
 bins=[max(map(abs,samples[i:i+441])) for i in range(0,len(samples),441)]
 print(key,round(peak),''.join(' .:-=+*#%@'[max(0,round(9+4*math.log10(max(v,1)/peak)))] for v in bins[::3]))
 start=max(0,next(i for i,v in enumerate(bins) if v>peak*.13)-2)*441
 end=min(len(samples),(len(bins)-next(i for i,v in enumerate(reversed(bins)) if v>peak*.024)+5)*441)
 start,end=cuts.get(key,(start,end))
 samples=samples[start:end]
 gain=27000/max(map(abs,samples))
 data=array.array('h',(round(x*gain*min(1,i/80,(len(samples)-1-i)/1100)) for i,x in enumerate(samples)))
 if key=='click':first=0
 if key=='metal':
  write('preview1.wav',mix);first=len(mix)
 if key==keys[0]:meta={}
 meta[key]=[round(len(mix)/44100,6),round(len(data)/44100,6)]
 mix.extend(data);mix.extend([0]*6615)
write('preview2.wav',mix[first:])
write('bank.wav',mix)
Path('bank.json').write_text(json.dumps(meta,indent=2))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','bank.wav','-b:a','160k','bank.mp3'],check=True)
print(meta)
