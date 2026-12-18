"""Put the Sumerian and Akkadian cards into the existing data.js (no 4-minute rebuild): python tools/add_ancient.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ancient
def main():
    path = os.path.join(os.path.dirname(HERE), 'data.js')
    text = open(path, encoding='utf8').read()
    data = [c for c in json.loads(text[text.index('=') + 1:].rstrip().rstrip(';')) if 'L' not in c]
    data += ancient.records()
    open(path, 'w', encoding='utf8').write('const CONCEPTS=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('ancient:', sum('L' in c for c in data), 'of', len(data))

if __name__ == '__main__':
    main()
