"""Turns the app's voice model into voice/model.onnx + voice/voice.json for the browser.
Needs torch, transformers, onnx, numpy. Model licence: CC BY-NC 4.0 (non-commercial only)."""
import hashlib, inspect, json, os, sys, wave
import numpy as np, onnx, torch
from onnx import TensorProto, helper, numpy_helper
from transformers import AutoTokenizer, VitsModel

ID = sys.argv[1] if len(sys.argv) > 1 else "ixxan/mms-tts-uig-script_arabic-UQSpeech"
OUT = sys.argv[2] if len(sys.argv) > 2 else "voice"
SAMPLE = "ئەسسالامۇ ئەلەيكۇم! ئۇيغۇر تىلى بىزنىڭ ئورتاق بايلىقىمىز."


class Wave(torch.nn.Module):
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, input_ids, attention_mask):
        return self.model(input_ids=input_ids, attention_mask=attention_mask).waveform


def halve(path):
    """Store big weights as float16 and cast back on load: half the download, same maths."""
    m = onnx.load(path)
    casts = []
    for t in list(m.graph.initializer):
        if t.data_type != TensorProto.FLOAT or int(np.prod(t.dims)) < 1024:
            continue
        name = t.name
        small = numpy_helper.from_array(numpy_helper.to_array(t).astype(np.float16), name + "_f16")
        m.graph.initializer.remove(t)
        m.graph.initializer.append(small)
        casts.append(helper.make_node("Cast", [small.name], [name], to=TensorProto.FLOAT))
    nodes = casts + list(m.graph.node)
    del m.graph.node[:]
    m.graph.node.extend(nodes)
    onnx.save(m, path)


def main():
    os.makedirs(OUT, exist_ok=True)
    tok = AutoTokenizer.from_pretrained(ID)
    model = VitsModel.from_pretrained(ID, attn_implementation="eager").eval()
    path = os.path.join(OUT, "model.onnx")
    enc = tok(SAMPLE, return_tensors="pt")
    extra = {"dynamo": False} if "dynamo" in inspect.signature(torch.onnx.export).parameters else {}
    with torch.no_grad():
        torch.onnx.export(
            Wave(model), (enc.input_ids, enc.attention_mask), path, opset_version=15,
            input_names=["input_ids", "attention_mask"], output_names=["waveform"],
            dynamic_axes={"input_ids": {0: "b", 1: "n"}, "attention_mask": {0: "b", 1: "n"},
                          "waveform": {0: "b", 1: "samples"}}, **extra)
    halve(path)
    data = open(path, "rb").read()
    rate = model.config.sampling_rate
    info = {"model": ID, "license": "CC BY-NC 4.0", "version": hashlib.sha256(data).hexdigest()[:12],
            "bytes": len(data), "sampling_rate": rate, "vocab": tok.get_vocab(), "pad_id": tok.pad_token_id,
            "add_blank": bool(tok.add_blank), "normalize": bool(tok.normalize)}
    with open(os.path.join(OUT, "voice.json"), "w", encoding="utf-8") as f:
        json.dump(info, f, ensure_ascii=False)

    # A sample from the finished file, to check by ear.
    try:
        import onnxruntime as ort
    except ImportError:
        print("onnxruntime not installed: skipped the sample")
    else:
        session = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
        audio = session.run(None, {"input_ids": enc.input_ids.numpy(),
                                   "attention_mask": enc.attention_mask.numpy()})[0][0]
        with wave.open(os.path.join(OUT, "sample.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
            w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f"{path}: {len(data) / 1e6:.0f} MB")


if __name__ == "__main__":
    main()
