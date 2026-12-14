"""One card per word or syllable, with printed headings and parent notes kept apart from practice items.
Hand-listed per pack and checked against the printed pages. Run after build_sections.py and build_poems.py."""
import json

path = "data/reading_packs.json"
data = json.load(open(path, encoding="utf-8"))
docs = {d["id"]: d for d in data["documents"]}

def line(doc, p, i): return docs[doc]["pages"][p]["lines"][i]["tokens"]
def text(doc, p, a, b=None): return " ".join(t["text"] for i in range(a, (a if b is None else b) + 1) for t in line(doc, p, i))

# items the import glued together, as printed
SPLIT = {"خاپاخەپخانە": "خاپا خەپ خانە", "خاتاخوشخوپ": "خاتا خوش خوپ", "گۆشگوتۇ": "گۆش گوتۇ",
         "گەمەگەپگۆش": "گەمە گەپ گۆش", "مەكتەپيەكتەك": "مەكتەپ يەكتەك"}

def singles(tokens):
    out = []
    for t in tokens:
        parts = SPLIT.get(t["text"], t["text"]).split()
        out += [t] if parts == [t["text"]] else [{"text": w} for w in parts]
    return out

def words(tokens, heading=""): return {"type": "words", "heading": heading, "hint": "", "tokens": singles(tokens)}
def rows(doc, pages): return [t for p, lines in pages for i in lines for t in line(doc, p, i)]
def sentences(doc, p, a, b, heading="", hint=False):
    return {"type": "sentences", "heading": "" if hint else heading, "hint": heading if hint else "",
            "lines": [line(doc, p, i) for i in range(a, b + 1)]}
def note(doc, p, a, b): return {"type": "note", "text": text(doc, p, a, b)}

for d in ("doc_13", "doc_19", "doc_23"):
    docs[d]["sections"] = [words([t for p in docs[d]["pages"] for l in p["lines"] for t in l["tokens"]])]

docs["doc_09"]["sections"] = [
    words(rows("doc_09", [(0, range(1, 6)), (1, range(5)), (2, range(5)), (3, range(5))]), text("doc_09", 0, 0)),
    sentences("doc_09", 4, 4, 13, text("doc_09", 4, 0)), note("doc_09", 4, 1, 3),
    sentences("doc_09", 5, 7, 16, text("doc_09", 5, 0)), note("doc_09", 5, 1, 6),
    sentences("doc_09", 6, 1, 8, text("doc_09", 6, 0), hint=True)]
docs["doc_16"]["sections"] = [
    words(rows("doc_16", [(0, range(1, 6))]), text("doc_16", 0, 0)),
    words(rows("doc_16", [(1, range(5)), (2, range(5)), (3, range(5))])),
    sentences("doc_16", 4, 4, 13, text("doc_16", 4, 0)), sentences("doc_16", 5, 4, 13),
    note("doc_16", 4, 1, 3)]

# قوشۇپ ئوقۇش: two-word phrases from the printed table (the import cut them apart and dropped repeats)
PHRASES = ["سۇ ئويناش", "جەڭ قىلىش", "جاپا تارتىش", "چانا تېيلىش", "چاپان سېلىش", "كۆك كۆز", "چاپان كېيىش", "چاپاق كۆز",
           "چاقماق قەنت", "قاتتىق نان", "يالغۇز قىلىش", "ئۇسسۇل ئويناش", "پالتا ئىزدەش", "كونا يول", "چىرايلىق ئۆي",
           "يېڭى ئاياق", "ئاش ئەت", "نومۇس قىلىش", "ناماز ئۆتەش", "سۇ چېچىش"]
docs["doc_22"]["sections"] = [{"type": "sentences", "heading": " ".join(t["text"] for t in line("doc_22", 0, 0)[:3]) if len(line("doc_22", 0, 0)) > 2 else "ئاددىي بوغۇملۇق سۆزلەر",
                               "lines": [[{"text": p}] for p in PHRASES]}]
docs["doc_25"]["sections"] = [{"type": "sentences", "heading": "", "lines": [[t] for p in docs["doc_25"]["pages"] for l in p["lines"] for t in l["tokens"]]}]
docs["doc_24"].pop("sections", None)  # syllable equations: the normal equation view is right

# Level 6's poems get their own sheet under the Rhymes tab; its word cards stay in Practice
poems = [s for s in docs["doc_14"]["sections"] if s["type"] == "poems"]
if poems:
    docs["doc_14"]["sections"] = [s for s in docs["doc_14"]["sections"] if s["type"] != "poems"]
    data["documents"] = [d for d in data["documents"] if d["id"] != "doc_14_poems"]
    data["documents"].append({"id": "doc_14_poems", "filename": "قوشاقلار (Level 6)", "category": "letter_rhymes_and_exercises",
                              "focus": "level_6", "pages": [], "sections": poems})
    data["pack_count"] = len(data["documents"])

# Blending equations built from words already in the word lists, split at syllable boundaries
TWO = "ئال+ما كى+تاب قە+لەم دەپ+تەر مەك+تەپ دۇ+كان با+زار ئى+شىك ئى+سىم دۇن+يا دې+ڭىز يۇل+تۇز يام+غۇر بۇل+بۇل تۇر+نا ئۆر+دەك تۈل+كە قو+غۇن دۇ+تار دوپ+پا"
THREE = "دې+رى+زە ئو+رۇن+دۇق مۇ+ئەل+لىم قې+رىن+داش ئو+يۇن+چۇق كې+پى+نەك تاش+پا+قا زى+را+پە ئۆ+مۈ+چۈك قۇ+لۇ+لە يو+پۇر+ماق ئىش+خا+نا دەر+ۋا+زا خە+رى+تە چاق+پە+لەك ئە+دەپ+لىك چى+راي+لىق سا+لا+مەت پا+را+خوت دۈ+شەن+بە"

def blend(doc_id, title, spec):
    lines = []
    for item in spec.split():
        syls = item.split("+")
        tokens = [x for s in syls for x in ("+", s)][1:] + ["".join(syls)]
        lines.append({"tokens": [{"text": t} for t in tokens]})
    data["documents"] = [d for d in data["documents"] if d["id"] != doc_id]
    data["documents"].append({"id": doc_id, "filename": title, "category": "syllable_and_word_lists",
                              "focus": "syllable blending", "pages": [{"lines": lines}]})

blend("blend_2", "ئىككى بوغۇملۇق سۆزلەر", TWO)
blend("blend_3", "ئۈچ بوغۇملۇق سۆزلەر", THREE)
data["pack_count"] = len(data["documents"])

with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
for d in ("doc_09", "doc_16", "doc_22"):
    for s in docs[d]["sections"]:
        print(d, s["type"], s.get("heading", ""), len(s.get("tokens", s.get("lines", []))))
