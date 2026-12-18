"""Voices of the Sumerian and Akkadian cards: audio/<sux|akk>/<fnv1a(say)>.mp3, the text is the card's 'say' (see ancient.py).
Same voices as SumerFast (Turkish reads Sumerian transliteration almost letter by letter) and AkkadFast (Arabic has q, ṣ, ṭ, ḫ, š and vowel length).
Delete audio/<lang>/ after changing a voice or ancient.say(). Run: ~/.venv/bin/uv run --quiet --no-project --with edge-tts python tools/ancient_audio.py"""
import asyncio, json, os
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = {'sux': 'tr-TR-AhmetNeural', 'akk': 'ar-SA-HamedNeural'}

def fnv(s):
    h = 0x811c9dc5
    for b in s.encode('utf8'):
        h = ((h ^ b) * 0x01000193) & 0xffffffff
    return f'{h:08x}'

async def main():
    text = open(os.path.join(ROOT, 'data.js'), encoding='utf8').read()
    data = json.loads(text[text.index('=') + 1:].rstrip().rstrip(';'))
    jobs = {}
    for c in data:
        if c.get('say'):
            jobs[c['L'], c['say']] = os.path.join(ROOT, 'audio', c['L'], fnv(c['say']) + '.mp3')
    for d in {os.path.dirname(p) for p in jobs.values()}:
        os.makedirs(d, exist_ok=True)
    todo = [(L, t, p) for (L, t), p in jobs.items() if not os.path.exists(p)]
    print(len(todo), 'of', len(jobs), 'files to generate')
    sem = asyncio.Semaphore(6)
    async def one(L, t, p):
        async with sem:
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(t, VOICES[L], rate='-20%').save(p)
                    if os.path.getsize(p): return
                except Exception as e:
                    if attempt == 2: print('FAIL', L, t, e)
                await asyncio.sleep(2)
            if os.path.exists(p) and not os.path.getsize(p): os.remove(p)
    await asyncio.gather(*(one(*j) for j in todo))

asyncio.run(main())
