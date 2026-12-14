"""Rebuilds poems from where they sit on the source PDF pages (the import merged side-by-side poems).
Usage: python3 scripts/build_poems.py <folder with the source PDFs>   (needs pdftotext)
Text comes from data/reading_packs.json where it matches; "pages" is left as it was."""
import glob, html, json, os, re, subprocess, sys, unicodedata as U

nfc = lambda s: U.normalize("NFC", s)
# doc id: (start of PDF name, pages with a poem grid, pages with one poem, pages with word cards)
BOOKS = {
 "doc_02": ("-خ قوشاقلىرىم", [1, 2], [], []),
 "doc_03": ("ئا قوشاقلىرىم", [1, 2, 3], [], []),
 "doc_10": ("ئۆ قوشاقلىرىم", [1, 2, 3], [], []),
 "doc_15": ("د  قوشاقلىرىم", [2, 3], [], []),
 "doc_18": ("ش قوشاقلىرىم", [7, 8, 9], [], []),
 "doc_20": ("ف قوشاقلىرىم", [1], [], []),
 "doc_21": ("ق قوشاقلىرىم", [2, 3], [], []),
 "doc_14": ("تېز_ساۋات_چىقىرىش_سۆزلۈكلىرى_6", [], range(13, 25), range(1, 13)),
}
END = re.compile(r"[،.!؟?,…؛:]")  # some PDFs put it at the "start"
FOLD = str.maketrans({"ی": "ى", "ي": "ى", "ھ": "ە", "ه": "ە", "ہ": "ە", "ٻ": "ې"})
letters = lambda s: "".join(c for c in U.normalize("NFKC", s) if U.category(c) == "Lo").translate(FOLD)
key = lambda s: "".join(sorted(letters(s)))
PUNCT = "،.!؟?,…؛:"

def pdf_pages(path):
    x = subprocess.run(["pdftotext", "-bbox", path, "-"], capture_output=True, text=True).stdout
    for m in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>', x, re.S):
        words = [(float(a), float(b), float(c), float(d), U.normalize("NFKC", html.unescape(t))) for a, b, c, d, t in
                 re.findall(r'<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">(.*?)</word>', m[3])]
        yield float(m[1]), float(m[2]), [w for w in words if not re.search(r"[A-Za-z0-9]", w[4])]

def lines_of(words, gap):
    """Words -> printed lines, right to left, split where the horizontal gap is a column gap."""
    rows = []
    for w in sorted(words, key=lambda w: w[1] + w[3]):
        c = (w[1] + w[3]) / 2
        if rows and abs(c - rows[-1][0]) < (w[3] - w[1]) * .45: rows[-1][1].append(w)
        else: rows.append([c, [w]])
    out = []
    for c, row in rows:
        row.sort(key=lambda w: -w[2])
        seg = [row[0]]
        for w in row[1:]:
            if seg[-1][0] - w[2] > gap:
                out.append(seg); seg = [w]
            else: seg.append(w)
        out.append(seg)
    return [{"y": sum(w[1] + w[3] for w in s) / 2 / len(s), "x": (min(w[0] for w in s) + max(w[2] for w in s)) / 2,
             "text": " ".join(w[4] for w in s)} for s in out]

def build(doc, spec, folder, missed):
    start, grids, singles, cards = spec
    found = [p for p in glob.glob(os.path.join(folder, "*.pdf")) if nfc(os.path.basename(p)).startswith(nfc(start))]
    assert len(found) == 1, (start, found)
    pages = list(pdf_pages(found[0]))
    whole, single = {}, {}
    for page in doc["pages"]:
        for line in page["lines"]:
            for t in line["tokens"]:
                whole.setdefault(key(t["text"]), []).append(t)
                for w in t["text"].split():
                    single.setdefault(key(w), []).append(t if w == t["text"] else {"text": w})

    def best(found, text):
        """Same letters can be different words: prefer the same order, forwards or backwards."""
        want = letters(text)
        for t in found:
            if letters(t["text"]) in (want, want[::-1]): return t
        return found[0]

    def tokens(text):
        if key(text) in whole: return [best(whole[key(text)], text)]
        words, out, i = text.split(), [], 0
        while i < len(words):
            w = words[i]
            if key(w) not in single and i + 1 < len(words) and key(w + words[i + 1]) in single:
                w += words[i + 1]; i += 1  # one word split by wide letter spacing
            i += 1
            marks = "".join(c for c in w if c in PUNCT)
            if not key(w):  # loose punctuation
                if out: out[-1] = {"text": out[-1]["text"] + marks}
                continue
            if key(w) not in single:
                missed.append((doc["id"], w)); out.append({"text": w}); continue
            tok = best(single[key(w)], w)
            if marks and not any(c in PUNCT for c in tok["text"]): tok = {"text": tok["text"] + marks}
            out.append(tok)
        return out

    poems = []
    def add(lines):
        lines = [l for l in lines if key(l["text"])]
        title = " ".join(t["text"] for t in tokens(lines[0]["text"]))
        poems.append({"title": title, "lines": [tokens(l["text"]) for l in lines[1:]]})

    for n in grids:
        W, H, words = pages[n - 1]
        for row in lines_of(words, W):  # drop the publisher footer (one long line at the very bottom)
            if row["y"] > H * .965 and len(row["text"].split()) > 6:
                words = [w for w in words if abs((w[1] + w[3]) / 2 - row["y"]) > H * .012]
        for bottom in (False, True):
            for left in (False, True):  # reading order: right column first
                cell = [w for w in words if (((w[0] + w[2]) / 2 < W / 2) == left) and (((w[1] + w[3]) / 2 > H / 2) == bottom)]
                if not cell: continue
                lines = lines_of(cell, W * .018)
                if sum(bool(END.search(l["text"])) for l in lines) < 2: continue
                head, body = lines[0], lines[1:]
                # two stanzas printed side by side inside one poem: right one first
                by_y = [l["y"] for l in body]
                if sum(any(abs(y - z) < H * .008 for z in by_y[:i]) for i, y in enumerate(by_y)) >= 3:
                    mid = (min(l["x"] for l in body) + max(l["x"] for l in body)) / 2
                    body.sort(key=lambda l: (l["x"] < mid, l["y"]))
                else:  # one column: a wide space is not a second stanza
                    head, *body = lines_of(cell, W)
                add([head] + body)
    for n in singles:
        W, H, words = pages[n - 1]
        add(lines_of([w for w in words if (w[1] + w[3]) / 2 < H * .93], W))

    if doc["id"] == "doc_18":  # letters missing from the PDF's text layer, checked against the printed page
        fix = lambda t: re.sub(r"^ك[ېٻ]ي[ىیي]$", "كېيىپ", re.sub(r"^تاتل[ىی](?![\u0600-\u06ff])", "تاتلىق", t))
        for p in poems:
            p["title"] = " ".join(fix(w) for w in p["title"].split())
            p["lines"] = [[{"text": " ".join(fix(w) for w in t["text"].split())} for t in l] for l in p["lines"]]

    sections = []
    if cards:
        toks = []
        for n in cards:
            W, H, words = pages[n - 1]
            for l in lines_of([w for w in words if (w[1] + w[3]) / 2 < H * .93], W * .02):
                if key(l["text"]): toks += tokens(l["text"])
        sections.append({"type": "words", "heading": "", "hint": "", "tokens": toks})
    sections.append({"type": "poems", "heading": "", "poems": poems})
    return sections

folder, missed = sys.argv[1], []
path = "data/reading_packs.json"
data = json.load(open(path, encoding="utf-8"))
for doc in data["documents"]:
    if doc["id"] in BOOKS:
        doc["sections"] = build(doc, BOOKS[doc["id"]], folder, missed)
        for s in doc["sections"]:
            if s["type"] == "words": print(doc["id"], "word cards", len(s["tokens"]))
            for p in s.get("poems", []):
                print(doc["id"], "##", p["title"], "::", " / ".join(" ".join(t["text"] for t in l) for l in p["lines"]))
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
print("not found in app data:", missed)
