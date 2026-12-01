"""Our own character voices (owner 2026-12-01: never a well-known/stock voice): blends of local Kokoro voices + a pitch
shift, so each one is new. Writes one sample per candidate: <name>.wav. Free, local."""
import numpy as np, soundfile as sf, subprocess
from kokoro_onnx import Kokoro
K = Kokoro('/home/user/kokoro/kokoro-v1.0.onnx', '/home/user/kokoro/voices-v1.0.bin'); SR = 24000
C = {  # name: (blend, semitones, speed, lines)
 'gus_A': ({'am_onyx': .5, 'bm_george': .5}, -2, 0.92, ["Don't.", "Otto. Don't."]),
 'gus_B': ({'am_puck': .6, 'am_echo': .4}, +1, 1.0, ["Don't.", "Otto. Don't."]),
 'gus_C': ({'bm_lewis': .5, 'am_michael': .5}, -1, 0.95, ["Don't.", "Otto. Don't."]),
 'otto_A': ({'am_fenrir': .6, 'am_puck': .4}, +1, 1.05, ["I'm just trying it out."]),
 'otto_B': ({'am_eric': .5, 'bm_fable': .5}, 0, 1.0, ["I'm just trying it out."]),
}
for name, (blend, st, spd, lines) in C.items():
    style = sum(K.get_voice_style(v) * w for v, w in blend.items())
    parts = []
    for ln in lines:
        a, _ = K.create(ln, voice=style, speed=spd, lang='en-us'); parts += [a.astype(np.float32), np.zeros(int(0.6 * SR), np.float32)]
    sf.write(f'/tmp/{name}_raw.wav', np.concatenate(parts), SR)
    r = 2 ** (st / 12)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'/tmp/{name}_raw.wav', '-af', f'asetrate={int(SR * r)},aresample={SR},atempo={1 / r:.4f}', f'{name}.wav'], check=True)
    print(name)
