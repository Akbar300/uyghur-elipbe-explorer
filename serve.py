"""Serves the app on this computer only, and speaks typed text at /tts?text=..."""
import functools, io, os, subprocess, sys
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

os.chdir(os.path.dirname(os.path.abspath(__file__)))
exec(open("make_audio.py", encoding="utf-8").read().split("items = json.load")[0])
vocab = tok.get_vocab()
URL = "http://127.0.0.1:8765/index.html"


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        u = urlparse(self.path)
        if u.path != "/tts":
            return super().do_GET()
        text = parse_qs(u.query).get("text", [""])[0].strip()[:400]
        # refuse text with letters the model would silently drop
        if not any(c.isalpha() for c in text) or any(c.isalpha() and c not in vocab for c in text):
            return self.send_error(422)
        with torch.no_grad():
            wave = model(**tok(text, return_tensors="pt")).waveform[0].numpy()
        rate = model.config.sampling_rate
        buf = io.BytesIO()
        scipy.io.wavfile.write(buf, rate, (clean(wave, rate) * 32767).astype(np.int16))
        self.send_response(200)
        self.send_header("Content-Type", "audio/wav")
        self.send_header("Content-Length", str(len(buf.getvalue())))
        self.end_headers()
        self.wfile.write(buf.getvalue())

    def log_message(self, *args):  # keep typed text out of the Terminal log
        pass


server = HTTPServer(("127.0.0.1", 8765), Handler)
print(f"App running at {URL}  (Ctrl+C to stop)")
if sys.platform == "darwin":
    if subprocess.run(["open", "-a", "Google Chrome", URL]).returncode:
        subprocess.run(["open", URL])
server.serve_forever()
