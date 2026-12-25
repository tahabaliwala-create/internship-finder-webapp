#!/usr/bin/env python3
"""Builds meaning.js: the small word-meaning model the ranking uses (see "Recommender" in CLAUDE.md).

Source: minishlab/potion-base-8M (Model2Vec, MIT licence), 29,528 word pieces x 256 numbers, 30 MB. Kept here: the first
12,000 pieces (roughly the most common English), every piece used in our own organisation files, and short word endings;
each number is stored in 4 bits with one scale per piece. Needs numpy. Run from the repo root:

  curl -LO https://huggingface.co/minishlab/potion-base-8M/resolve/main/model.safetensors
  curl -LO https://huggingface.co/minishlab/potion-base-8M/resolve/main/tokenizer.json
  python3 docs/build-meaning.py <folder with those two files>

Rebuilding is only worth it after adding many organisations: a word that isn't in the file is simply split or skipped."""
import base64, json, re, sys
import numpy as np

D = 256
src = sys.argv[1].rstrip("/")
raw = open(src + "/model.safetensors", "rb").read()
n = int.from_bytes(raw[:8], "little")
M = np.frombuffer(raw[8 + n:], np.float32).reshape(-1, D)
vocab = json.load(open(src + "/tokenizer.json"))["model"]["vocab"]
assert len(vocab) == len(M)


def pieces(w):
    out, i = [], 0
    while i < len(w):
        j = len(w)
        while j > i and ("##" if i else "") + w[i:j] not in vocab:
            j -= 1
        if j == i:
            break
        out.append(("##" if i else "") + w[i:j])
        i = j
    return out


used = set()
for f in ("companies.js", "companies2.js", "companies3.js", "companies_info.js", "index.html"):
    for w in set(re.findall("[a-z0-9]+", open(f, encoding="utf-8").read().lower())):
        if len(w) < 30:
            used.update(pieces(w))
keep = [t for t, i in sorted(vocab.items(), key=lambda x: x[1])
        if re.fullmatch("(##)?[a-z0-9]+", t) and (i < 12000 or t in used or (t.startswith("##") and len(t) <= 4))]
X = M[[vocab[t] for t in keep]]
s = np.abs(X).max(1)
top = float(s.max())
s8 = np.clip(np.ceil(s / top * 255), 1, 255).astype(np.uint8)
q = (np.clip(np.round(X / (s8[:, None] / 255 * top) * 7), -7, 7) + 8).astype(np.uint8)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
LICENCE = """MIT License

Copyright (c) 2024 Thomas van Dongen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE."""
with open("meaning.js", "w") as f:
    f.write("/* Word-meaning model for the ranking, built by docs/build-meaning.py. A cut-down copy of potion-base-8M by Minish Lab\n"
            "   (https://huggingface.co/minishlab/potion-base-8M).\n"
            "   v: word pieces, s: one scale per piece, q: %d numbers per piece, 4 bits each.\n\n%s */\n" % (D, LICENCE))
    f.write('window.MEANING={d:%d,top:%.6f,v:"%s",s:"%s",q:"%s"};\n'
            % (D, top, " ".join(keep), b64(s8), b64(q[:, ::2] | (q[:, 1::2] << 4))))
print(len(keep), "pieces")
