#!/usr/bin/env python3
"""Převod zvířat z knihovny animaJS (MIT, © 2026 maxliebscher) do data/zver.bin a zver.json.
Bere se jen tvar, barvy a klouby; pohyb počítá js/rpg/zver.js.
Použití: python3 nastroje/zver.py <složka animaJS/assets>"""
import json, struct, sys
import numpy as np, meshoptimizer as mo
D = sys.argv[1].rstrip('/') + '/'
CO = [('srna', 'deer', 'roe-deer', 9000), ('laň', 'deer', 'roe-doe', 8000), ('prase', 'boars', 'wild-boar', 9000), ('zajic', 'woodlandEdge', 'brown-hare', 6000), ('veverka', 'woodlandEdge', 'red-squirrel', 6000), ('jezek', 'woodlandEdge', 'hedgehog', 12000), ('liska', 'carnivores', 'red-fox', 9000), ('ptak', 'hedges', 'blackbird', 5000)]
def cti(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5126: '<f4', 5123: '<u2', 5121: 'u1', 5125: '<u4'}[a['componentType']]; c = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        z = np.dtype(dt).itemsize * c; k = v.get('byteStride', z); r = np.frombuffer(B, 'u1', k * (a['count'] - 1) + z, v.get('byteOffset', 0) + a.get('byteOffset', 0)); return np.ndarray((a['count'], c), dt, r.tobytes(), 0, (k, np.dtype(dt).itemsize)).copy()
    return j, acc
def sit(j, acc, key):
    sc = next(s for s in j['scenes'] if s['extras']['key'] == key); e = sc['extras']; an = e['anchors']; V = []
    for ni in sc['nodes']:
        nd = j['nodes'][ni]; m = j['meshes'][nd['mesh']]['primitives'][0]; A = m['attributes']; P = acc(A['POSITION']).astype('f4').copy(); N = acc(A['NORMAL']).astype('f4').copy(); K = acc(A['COLOR_0']) / 65535.0; I = acc(m['indices']).ravel().astype('u4')
        if '_BONES' in A: V.append((P, N, K, acc(A['_BONES']).astype('u1'), acc(A['_BLEND']).astype('u1'), I)); continue
        c = nd['name'][len(key) + 1:]; t = {'body': (0, 0, 0), 'head': an['neck'] if P[:, 0].min() < -.05 else an['head'], 'mantle': (0, 0, 0), 'armL': PT['armL'], 'armR': PT['armR'], 'handL': PT['handL'], 'handR': PT['handR'], 'tail': PT['tail'], 'feet': an['feet'], 'tibia': an['feet'], 'shank': np.add(an['feet'], an['hock'])}[c]
        for zn in ([-1, 1] if c in ('feet', 'tibia', 'shank') else [0]):
            k = {'body': 0, 'head': 1, 'mantle': 2, 'armL': 3, 'handL': 4, 'armR': 5, 'handR': 6, 'tail': 7}.get(c, 8 if zn < 0 else 9); q = P + np.array([t[0], t[1], t[2] + zn * .014], 'f4'); b = np.zeros((len(P), 4), 'u1'); b[:, 0] = k; w = np.zeros((len(P), 4), 'u1'); w[:, 0] = 255; V.append((q, N, K, b, w, I))
    o = 0; L = [[] for _ in range(6)]
    for v in V:
        for i in range(5): L[i].append(v[i])
        L[5].append(v[5] + o); o += len(v[0])
    return e, [np.concatenate(x) for x in L]
PT = {'armL': (.028, .026, -.02), 'armR': (.028, .026, .02), 'handL': (.03, .028, -.1), 'handR': (.03, .028, .1), 'tail': (-.048, .002, 0)}
def zjednodus(V, cil):
    P, N, K, B, W, I = V
    if len(I) // 3 > cil:
        d = np.zeros(len(I), 'u4'); n = mo.simplify(d, I, P.copy(), len(I), len(P), 12, cil * 3, .02); I = d[:int(n)]
    u, I = np.unique(I, return_inverse=True); return [x[u] for x in (P, N, K, B, W)] + [I.astype('u2')]
out = bytearray(); J = {}
def pis(a):
    while len(out) % 4: out.append(0)
    o = len(out); out.extend(a.tobytes()); return o
for jm, pk, key, cil in CO:
    q = {}
    for lod, s in ((0, ''), (1, '-far')):
        j, acc = cti(f'{D}animals-{pk}{s}.glb'); e, V = sit(j, acc, key); P, N, K, B, W, I = zjednodus(V, cil); m = float(np.abs(P).max())
        if jm in ('srna', 'laň'): K = (K * .8 + (K @ [.3, .6, .1])[:, None] * .2) * .85
        W = W.astype(int); assert (abs(W.sum(1) - 255) < 8).all(), W.sum(1)[:5]
        q[f'l{lod}'] = dict(n=len(P), ni=len(I), m=m, p=pis(np.round(P / m * 32767).astype('<i2')), nr=pis(np.round(N * 127).astype('i1')), k=pis(np.round(np.clip(K, 0, 1) * 65535).astype('<u2')), b=pis(B), w=pis(W.astype('u1')), i=pis(I)); print(jm, lod, len(V[5]) // 3, '->', len(I) // 3, 'trojúhelníků', len(P), 'bodů')
        if not lod:
            a = e['anchors']; q.update(noha=e['foot'], pohyb=e['motion'], hips=a.get('hips'), chest=a.get('chest'), neck=a.get('neck'), nape=a.get('nape'), head=a.get('head'), nose=a.get('nose'), jaw=a.get('jaw'), usi=a.get('ears'), tail=a.get('tail'), brush=a['brush'] if isinstance(a.get('brush'), list) else [], tl=a.get('tailLength'), nohy=a.get('legs'), kosti=a.get('skin', 10))
            if jm == 'ptak': q['pt'] = PT
    J[{'laň': 'lan'}.get(jm, jm)] = q
open('data/zver.bin', 'wb').write(out); json.dump(J, open('data/zver.json', 'w'), separators=(',', ':')); print(len(out) // 1024, 'kB')
