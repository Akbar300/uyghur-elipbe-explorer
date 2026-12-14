"""Groups the practice packs into poems, word lists, sentences and parent notes.
The PDF import kept one row per printed line, so side-by-side poems came out interleaved.
Adds "sections" to data/reading_packs.json; "pages" is left as it was. Run again after re-importing."""
import json, re

# Line refs are "page.line" (0-based). Each pack is listed by hand: no guessing.
def R(page, a, b=None):
    return [(page, i) for i in range(a, (a if b is None else b) + 1)]

def poems(head, title_refs, body, cols=True):
    return ("poems", head, title_refs, body, cols)

def words(head, refs, hint=()):
    return ("words", head, refs, list(hint))

SPEC = {
 "doc_01": [
   ("poems1", R(1,0), [(R(1,1), R(1,2,5)), (R(1,6), R(1,7,10))]),
   words(R(2,0), R(2,1,3)), words(R(4,0), R(4,1,5) + R(5,0,4) + R(6,0,4) + R(7,0,4))],
 "doc_04": [
   poems(R(1,0), R(1,1), R(1,2,5)),
   words(R(2,0), R(2,1,3)), words(R(4,0), R(4,3,5), R(4,1,2)), words([], R(5,2,4), R(5,0,1)),
   words(R(6,0), R(6,1,5) + R(7,0,4) + R(8,0,4)),
   ("sentences", R(9,0), R(9,7,16)), ("note", R(9,1,6))],
 "doc_05": [
   poems(R(1,0), R(1,1), R(1,2,5)),
   words(R(2,0), R(2,1,3)), words([], R(4,2) + R(4,4), R(4,0,1)),
   words(R(5,0), R(5,1,5) + R(6,0,4) + R(7,0,4)),
   ("sentences", R(8,0), R(8,7,16) + R(9,7,16) + R(10,7,16)),
   ("sentences", R(11,0), R(11,1,7)), ("note", R(8,1,6) + R(9,1,6))],
 "doc_06": [
   poems(R(1,0), R(1,2) + R(1,1), R(1,3,6)),
   ("story", R(4,2), R(4,3,8)),
   words([], R(5,0,4) + R(6,0,4))],
 "doc_07": [
   poems(R(1,0), R(1,1), R(1,2,5)),
   words(R(2,0), R(2,1,3)), words(R(4,0), R(4,3,4), R(4,2)),
   words(R(5,0), R(5,1,5) + R(6,0,4) + R(7,0,4)),
   ("sentences", R(8,0), R(8,4,13)), ("note", R(8,1,3))],
 "doc_08": [
   poems(R(1,0), R(1,1), R(1,2,5)),
   words([], R(4,2,5), R(4,0,1)), words([], R(5,2,3), R(5,0,1)), words([], R(6,0,4)),
   ("sentences", R(7,0), R(7,7,16)), ("note", R(7,1,6))],
}

def build(doc, spec):
    line = lambda ref: doc["pages"][ref[0]]["lines"][ref[1]]["tokens"]
    text = lambda refs: " ".join(t["text"] for r in refs for t in line(r)).strip()
    out = []
    for s in spec:
        kind = s[0]
        if kind == "poems1":  # one column, one title each
            _, head, items = s
            out.append({"type": "poems", "heading": text(head), "poems": [
                {"title": text(t), "lines": [line(r) for r in body]} for t, body in items]})
        elif kind == "poems":  # two columns: first token is the right-hand poem
            _, head, titles, body, _cols = s
            names = [t for r in titles for t in line(r)]
            assert len(names) == 2 and all(len(line(r)) == 2 for r in body), (doc["id"], titles)
            out.append({"type": "poems", "heading": text(head), "poems": [
                {"title": names[c]["text"], "lines": [[line(r)[c]] for r in body]} for c in (0, 1)]})
        elif kind == "words":
            _, head, refs, hint = s
            toks = []
            for r in refs:
                for t in line(r):
                    parts = [p for p in re.split(r"[\s،,]+", t["text"]) if p]
                    toks += [t] if len(parts) == 1 and parts[0] == t["text"] else [{"text": p} for p in parts]
            out.append({"type": "words", "heading": text(head), "hint": text(hint), "tokens": toks})
        elif kind == "sentences":
            _, head, refs = s
            out.append({"type": "sentences", "heading": text(head), "lines": [line(r) for r in refs]})
        elif kind == "story":
            _, head, refs = s
            out.append({"type": "story", "heading": text(head), "lines": [line(r) for r in refs]})
        elif kind == "note":
            out.append({"type": "note", "text": text(s[1])})
    return out

path = "data/reading_packs.json"
data = json.load(open(path, encoding="utf-8"))
for doc in data["documents"]:
    if doc["id"] in SPEC:
        doc["sections"] = build(doc, SPEC[doc["id"]])
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
for doc in data["documents"]:
    for s in doc.get("sections", []):
        if s["type"] == "poems":
            for p in s["poems"]:
                print(doc["id"], p["title"], "::", " / ".join(t[0]["text"] if len(t) == 1 else " ".join(x["text"] for x in t) for t in p["lines"]))
