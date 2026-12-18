"""Sumerian (sux) and Akkadian (akk) decks for Cards. Authored lists here; the cuneiform comes from OGSL (CC0) through
SumerFast/tools/cun.py and AkkadFast/tools/akk.py, so both sites and Cards spell every word the same way.

Record (c.L = the deck it belongs to):
  p g  sign (logogram):  a = reading in that language, x = sign name, img = stylised picture of the sign
  p s  syllable sign:    a = the sound, img = picture
  p m  number:           a = number name, x = digits, img = picture of the numeral sign
  p w  short word:       a = word, x = syllabic spelling, u = cuneiform (badge over the photo), f = photo key (n + English noun)
say = what the voice reads (Turkish spelling for Sumerian, Arabic spelling for Akkadian: see the sites' gen_audio.py).
Run: python tools/add_ancient.py (adds the records to data.js); python tools/glyphs.py (pictures); python tools/ancient_audio.py (mp3)."""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIB = os.path.dirname(ROOT)
sys.path[:0] = [os.path.join(SIB, 'SumerFast', 'tools'), os.path.join(SIB, 'AkkadFast', 'tools')]
import cun, akk                                                     # noqa: E402

def sign_char(name):
    """a sign by its OGSL name or any of its values (SL name first: 9(DIŠ) is the numeral, not ILIMMU)"""
    s = akk.SL.get(name)
    if isinstance(s, dict) and s.get('utf8'):
        return s['utf8']
    n = akk.INDEX.get(name.lower()) or akk.INDEX.get(name)
    return akk.SL[n]['utf8'] if n else None

# ---- signs: (Sumerian reading, Akkadian reading, sign name for OGSL, ru, en); a sign is a word-picture --------------------
SIGNS = [
    ('lugal', 'šarrum', 'LUGAL', 'царь', 'king'), ('e₂', 'bītum', 'E₂', 'дом, храм', 'house, temple'), ('an', 'ilum', 'AN', 'небо; бог', 'sky; god'),
    ('kur', 'mātum', 'KUR', 'страна; гора', 'land; mountain'), ('iri', 'ālum', 'URU', 'город', 'city'), ('dumu', 'mārum', 'DUMU', 'сын, ребёнок', 'son, child'),
    ('lu₂', 'awīlum', 'LU₂', 'человек', 'man, person'), ('munus', 'sinništum', 'MUNUS', 'женщина', 'woman'), ('ninda', 'akalum', 'NINDA', 'хлеб', 'bread'),
    ('gud', 'alpum', 'GU₄', 'бык', 'ox'), ('še', 'še\'um', 'ŠE', 'ячмень', 'barley'), ('dub', 'ṭuppum', 'DUB', 'табличка', 'tablet'),
    ('eme', 'lišānum', 'EME', 'язык', 'tongue, language'), ('saĝ', 'qaqqadum', 'SAG', 'голова', 'head'), ('igi', 'īnum', 'IGI', 'глаз', 'eye'),
    ('šu', 'qātum', 'ŠU', 'рука', 'hand'), ('a', 'mû', 'A', 'вода', 'water'), ('ud', 'ūmum', 'UD', 'день; солнце', 'day; sun'),
    ('ĝiš', 'iṣum', 'GIŠ', 'дерево', 'tree, wood'), ('ku₆', 'nūnum', 'KU₆', 'рыба', 'fish'), ('mušen', 'iṣṣūrum', 'MUŠEN', 'птица', 'bird'),
    ('udu', 'immerum', 'UDU', 'овца', 'sheep'), ('ab₂', 'lītum', 'AB₂', 'корова', 'cow'), ('ma₂', 'eleppum', 'MA₂', 'лодка', 'boat'),
    ('kaš', 'šikarum', 'KAŠ', 'пиво', 'beer'), ('id₂', 'nārum', 'ID₂', 'река', 'river'), ('ur', 'kalbum', 'UR', 'собака', 'dog'),
    ('anše', 'imārum', 'ANŠE', 'осёл', 'donkey'), ('gal', 'rabûm', 'GAL', 'большой', 'big'), ('tur', 'ṣeḫrum', 'TUR', 'маленький', 'small'),
    ('mu', 'šumum', 'MU', 'имя; год', 'name; year'), ('ki', 'erṣetum', 'KI', 'земля, место', 'earth, place'), ('ka', 'pûm', 'KA', 'рот; слово', 'mouth; word')
]

# ---- syllables: (sound, other meaning ru, en, Sumerian word of the same sign) — from SumerFast GRID --------------------------
SUX_SYL = {'a': ('вода', 'water', 'a'), 'u': ('десять', 'ten', 'u'), 'bi': ('пиво', 'beer', 'kaš'), 'da': ('сторона', 'side', 'da'), 'di': ('суд; здоровье', 'case; health', 'di'),
           'du': ('идти; стоять', 'go; stand', 'du'), 'ga': ('молоко', 'milk', 'ga'), 'gi': ('тростник', 'reed', 'gi'), 'gu': ('нить', 'thread', 'gu'), 'ḫa': ('рыба', 'fish', 'ku₆'),
           'ḫi': ('хороший', 'good', 'dug₃'), 'ḫu': ('птица', 'bird', 'mušen'), 'ka': ('рот; слово', 'mouth; word', 'ka'), 'ki': ('земля, место', 'earth, place', 'ki'),
           'ku': ('сидеть', 'sit', 'tuš'), 'lu': ('овца', 'sheep', 'udu'), 'mi': ('ночь', 'night', 'ge₆'), 'mu': ('имя; год', 'name; year', 'mu'), 'ni': ('масло', 'oil', 'i₃'),
           'nu': ('не', 'not', 'nu'), 'ra': ('бить', 'strike', 'ra'), 'ru': ('падать', 'fall', 'šub'), 'sa': ('жила', 'sinew', 'sa'), 'si': ('рог', 'horn', 'si'), 'su': ('кожа, тело', 'skin, body', 'su'),
           'ši': ('глаз', 'eye', 'igi'), 'šu': ('рука', 'hand', 'šu'), 'ti': ('жизнь; стрела', 'life; arrow', 'til₃'), 'za': ('камень', 'stone', 'na₄'), 'zi': ('жизнь, дыхание', 'life, breath', 'zi'),
           'zu': ('знать', 'know', 'zu')}
SYL = [v for v in 'a e i u'.split()] + [c + v for c in 'b d g ḫ k l m n r s š t z'.split() for v in 'aiu']
NAMES = {1: ('ištēn', 'aš'), 2: ('šina', 'min'), 3: ('šalāš', 'eš₅'), 4: ('erbe', 'limmu₂'), 5: ('ḫamiš', 'ia₂'), 6: ('šediš', 'aš₃'), 7: ('sebe', 'imin'), 8: ('samāne', 'ussu'),
         9: ('tiše', 'ilimmu'), 10: ('ešer', 'u'), 20: ('ešrā', 'niš'), 30: ('šalāšā', 'ušu₃'), 40: ('erbeā', 'nimin'), 50: ('ḫamšā', 'ninnu'), 60: ('šūši', 'ĝeš₂')}
RU = {1: 'один', 2: 'два', 3: 'три', 4: 'четыре', 5: 'пять', 6: 'шесть', 7: 'семь', 8: 'восемь', 9: 'девять', 10: 'десять', 20: 'двадцать', 30: 'тридцать', 40: 'сорок', 50: 'пятьдесят', 60: 'шестьдесят'}
EN = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty'}
NUM_SIGN = {n: f'{n}(DIŠ)' for n in range(1, 10)} | {10: '1(U)', 20: '2(U)', 30: '3(U)', 40: '4(U)', 50: '5(U)', 60: '1(GEŠ₂)'}

# ---- short words: (Sumerian, Akkadian, ru, en, photo noun) -------------------------------------------------------------
WORDS = [
    ('lugal', 'šarrum', 'царь', 'king', 'king crown'), ('e₂', 'bītum', 'дом', 'house', 'house'), ('iri', 'ālum', 'город', 'city', 'city'), ('kur', 'šadûm', 'гора', 'mountain', 'mountain'),
    ('an', 'šamû', 'небо', 'sky', 'sky'), ('ki', 'erṣetum', 'земля', 'earth', 'earth'), ('a', 'mû', 'вода', 'water', 'water'), ('ninda', 'akalum', 'хлеб', 'bread', 'bread'),
    ('kaš', 'šikarum', 'пиво', 'beer', 'beer'), ('i₃', 'šamnum', 'масло', 'oil', 'oil'), ('še', 'še\'um', 'ячмень', 'barley', 'barley'), ('udu', 'immerum', 'овца', 'sheep', 'sheep'),
    ('gud', 'alpum', 'бык', 'ox', 'ox'), ('ur', 'kalbum', 'собака', 'dog', 'dog'), ('anše', 'imārum', 'осёл', 'donkey', 'donkey'), ('ku₆', 'nūnum', 'рыба', 'fish', 'fish'),
    ('mušen', 'iṣṣūrum', 'птица', 'bird', 'bird'), ('ĝiš', 'iṣum', 'дерево', 'tree', 'tree'), ('na₄', 'abnum', 'камень', 'stone', 'stone'), ('ka', 'pûm', 'рот', 'mouth', 'open mouth'),
    ('šu', 'qātum', 'рука', 'hand', 'hand'), ('igi', 'īnum', 'глаз', 'eye', 'eye'), ('saĝ', 'qaqqadum', 'голова', 'head', 'human head'), ('ĝeštug₂', 'uznum', 'ухо', 'ear', 'human ear'),
    ('zu₂', 'šinnum', 'зуб', 'tooth', 'teeth smile'), ('eme', 'lišānum', 'язык', 'tongue', 'tongue out'), ('ĝiri₃', 'šēpum', 'нога', 'foot', 'bare foot'),
    ('šag₄', 'libbum', 'сердце', 'heart', 'red heart'), ('dumu', 'mārum', 'сын', 'son', 'child'), ('lu₂', 'awīlum', 'человек', 'man', 'man'), ('munus', 'sinništum', 'женщина', 'woman', 'woman'),
    ('dub', 'ṭuppum', 'табличка', 'tablet', 'clay tablet'), ('ma₂', 'eleppum', 'лодка', 'boat', 'boat'), ('id₂', 'nārum', 'река', 'river', 'river'), ('u₄', 'ūmum', 'день', 'day', 'sunrise'),
    ('utu', 'šamšum', 'солнце', 'sun', 'sun'), ('mul', 'kakkabum', 'звезда', 'star', 'star'), ('ab₂', 'lītum', 'корова', 'cow', 'cow'), ('ge₆', 'mūšum', 'ночь', 'night', 'night'),
    ('izi', 'išātum', 'огонь', 'fire', 'fire'), ('kaskal', 'ḫarrānum', 'дорога', 'road', 'road'), ('ig', 'daltum', 'дверь', 'door', 'door'), ('bad₃', 'dūrum', 'стена', 'wall', 'wall'),
    ('ama', 'ummum', 'мать', 'mother', 'mother'), ('ad-da', 'abum', 'отец', 'father', 'father'), ('šeš', 'aḫum', 'брат', 'brother', 'brother'), ('nin₉', 'aḫātum', 'сестра', 'sister', 'sister'),
    ('dingir', 'ilum', 'бог', 'god', 'god'), ('nin', 'bēltum', 'госпожа', 'lady', 'queen'), ('dug', 'karpatum', 'горшок', 'pot', 'clay pot'), ('gi', 'qanûm', 'тростник', 'reed', 'reed'),
    ('{ĝiš}nu₂', 'eršum', 'ложе', 'bed', 'bed'), ('ĝeštin', 'karānum', 'вино', 'wine', 'wine'), ('ga', 'šizbum', 'молоко', 'milk', 'milk'), ('lal₃', 'dišpum', 'мёд', 'honey', 'honey'),
    ('muš', 'ṣerrum', 'змея', 'snake', 'snake'), ('ur-maḫ', 'nēšum', 'лев', 'lion', 'lion')
]

def hexname(glyphs):
    return '-'.join(f'{ord(ch):x}' for ch in glyphs)

def pic(style, glyphs):
    """picture file of a sign: c = clay (signs), l = lapis (syllables), n = numerals"""
    return f'glyphs/{style}-{hexname(glyphs)}.webp'

def records():
    """all Sumerian and Akkadian cards, in teaching order"""
    out = []
    def add(L, **kw):
        out.append({'L': L, **{k: v for k, v in kw.items() if v not in ('', None)}})
    for sx, ak, name, ru, en in SIGNS:
        g = sign_char(name)
        for L, a in (('sux', sx), ('akk', ak)):
            add(L, p='g', e=en, r=ru, a=a, x=name, img=pic('c', g), say=say(L, a), o=sign_note(L, a, ru, en))
    for v in SYL:
        g = akk.sign(v)
        for L in ('sux', 'akk'):
            ru, en, w = SUX_SYL.get(v, ('', '', '')) if L == 'sux' else ('', '', '')
            add(L, p='s', e=f'syllable {v}', r=f'слог {v}', a=v, img=pic('l', g), say=say(L, v),
                o={'ru': f'Тот же знак читается {w} — «{ru}»', 'en': f'The same sign reads {w}: “{en}”'} if w else None)
    for n, nm in NAMES.items():
        g = sign_char(NUM_SIGN[n])
        for L, a in (('akk', nm[0]), ('sux', nm[1])):
            add(L, p='m', e=EN[n], r=RU[n], a=a, x=str(n), n=str(n), img=pic('n', g), say=say(L, a))
    for sx, ak, ru, en, ph in WORDS:
        for L, a in (('sux', sx), ('akk', ak)):
            if L == 'sux':
                c, bad = cun.cuneiform(a); x = ''
                assert not bad, (a, bad)
            else:
                x, c = akk.spelled(a)
            add(L, p='w', e=en, r=ru, a=a if L == 'akk' else re.sub(r'[{}]', '', a), x=x, u=c, f='n' + ph, say=say(L, a),
                o={'ru': f'Читается: {akk.cyr(a)}', 'en': f'Read: {x}'} if L == 'akk' else None)
    return out

def say(L, a):
    a = re.sub(r'\{[^}]*\}', '', a) if L == 'sux' else a
    return cun.reading(a) if L == 'sux' else akk.tts(a)

def sign_note(L, a, ru, en):
    return None

if __name__ == '__main__':
    r = records()
    print(len(r), 'records', {L: sum(c['L'] == L for c in r) for L in ('sux', 'akk')})
    for c in r[:3] + r[-3:]: print(c)
