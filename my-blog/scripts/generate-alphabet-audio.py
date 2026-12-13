"""Generate the site's US-English child-voice alphabet clips.
Requires edge-tts==7.3.1; optional ALPHABET_AUDIO_PROXY environment variable.
Generated MP3s are committed, so builds and visitors need no TTS credentials.
"""
import asyncio
import os
from pathlib import Path
import edge_tts

NAMES = ['Ay', 'Bee', 'See', 'Dee', 'E', 'Ef', 'Gee', 'Aitch', 'Eye', 'Jay', 'Kay', 'El', 'Em', 'En', 'Oh', 'Pee', 'Cue', 'Ar', 'Ess', 'Tee', 'You', 'Vee', 'Double you', 'Ex', 'Why', 'Zee']
DEST = Path(__file__).resolve().parent.parent / 'blog/.vuepress/public/audio/alphabet-ana'
async def main():
    DEST.mkdir(parents=True, exist_ok=True)
    limit = asyncio.Semaphore(3)
    async def generate(index, name):
        async with limit:
            letter = chr(65 + index)
            await edge_tts.Communicate(name + '.', 'en-US-AnaNeural', rate='-8%', proxy=os.getenv('ALPHABET_AUDIO_PROXY')).save(str(DEST / (letter + '.mp3')))
            print(letter, flush=True)
    await asyncio.gather(*(generate(i, name) for i, name in enumerate(NAMES)))
if __name__ == '__main__':
    asyncio.run(main())
