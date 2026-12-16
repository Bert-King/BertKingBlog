"""Generate isolated letter names without sentence prefixes (macOS Samantha + ffmpeg)."""
import json,subprocess,tempfile,os
from pathlib import Path
DEST=Path(__file__).resolve().parent.parent/'blog/.vuepress/public/audio/alphabet-clear-v3'
NAMES=['ay','bee','see','dee','ee','eff','gee','aitch','eye','jay','kay','ell','em','en','oh','pee','cue','are','ess','tee','you','vee','double you','ex','why','zee']
DEST.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
 for letter,name in zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ',NAMES):
  source=Path(tmp)/(letter+'.aiff')
  subprocess.run(['/usr/bin/say','-v','Samantha','-r','145','-o',str(source),name],check=True)
  subprocess.run([os.getenv('ALPHABET_FFMPEG','ffmpeg'),'-hide_banner','-loglevel','error','-y','-i',str(source),'-af','silenceremove=start_periods=1:start_threshold=-45dB,adelay=70','-codec:a','libmp3lame','-q:a','2',str(DEST/(letter+'.mp3'))],check=True)
(DEST/'manifest.json').write_text(json.dumps({'voice':'Samantha','locale':'en-US','method':'Isolated letter names; no sentence context or boundary cropping','utterances':dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ',NAMES))},indent=2))
