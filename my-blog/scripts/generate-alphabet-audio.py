"""Generate US child-voice letter names in explicit alphabet context.
Requires edge-tts==7.3.1 and ffmpeg (or ALPHABET_FFMPEG).
Use word boundaries to extract only the named letter, never respell it as a word.
"""
import asyncio
import json
import os
import subprocess
import tempfile
from pathlib import Path
import edge_tts

DEST = Path(__file__).resolve().parent.parent / 'blog/.vuepress/public/audio/alphabet-ana-v2'
VOICE = 'en-US-AnaNeural'
async def main():
    DEST.mkdir(parents=True, exist_ok=True)
    limit = asyncio.Semaphore(3)
    async def generate(letter):
        async with limit:
            phrase = 'The letter ' + letter + '.'
            with tempfile.TemporaryDirectory(prefix='alphabet-context-') as tmp:
                source = Path(tmp) / 'context.mp3'
                words = []
                with source.open('wb') as output:
                    async for chunk in edge_tts.Communicate(phrase, VOICE, rate='-8%', boundary='WordBoundary', proxy=os.getenv('ALPHABET_AUDIO_PROXY')).stream():
                        if chunk['type'] == 'audio': output.write(chunk['data'])
                        elif chunk['type'] == 'WordBoundary': words.append(chunk)
                word = words[-1]
                if word['text'].strip('.').upper() != letter:
                    raise ValueError('Unexpected letter alignment: ' + repr(words))
                start = max(0, word['offset'] / 10000000 - 0.01)
                duration = word['duration'] / 10000000 + 0.21
                subprocess.run([os.getenv('ALPHABET_FFMPEG', 'ffmpeg'), '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(start), '-i', str(source), '-t', str(duration), '-af', 'adelay=70', '-codec:a', 'libmp3lame', '-q:a', '2', str(DEST / (letter + '.mp3'))], check=True)
                print(letter, flush=True)
                return {'letter': letter, 'context': phrase, 'boundary': word}
    items = await asyncio.gather(*(generate(l) for l in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'))
    (DEST / 'manifest.json').write_text(json.dumps({'voice': VOICE, 'locale': 'en-US', 'method': 'Letter names extracted from explicit alphabet context using service word boundaries', 'letters': items}, indent=2))
if __name__ == '__main__':
    asyncio.run(main())
