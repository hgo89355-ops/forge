"""Try Chatterbox (open-source, MIT) for short character sounds/lines; default voice, a few takes with more emotion."""
import torch, torchaudio as ta, perth
if perth.PerthImplicitWatermarker is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker   # the watermark lib's native part is missing here
from chatterbox.tts import ChatterboxTTS
m = ChatterboxTTS.from_pretrained(device='cpu')
lines = {'whoa1': 'Whoa… whoa whoa whoa!', 'whoa2': 'Whoooa!', 'gus_dont': "Otto, don't!", 'otto_try': "Relax. I'm just trying it out."}
for k, txt in lines.items():
    for ex in (0.5, 0.9):
        w = m.generate(txt, exaggeration=ex, cfg_weight=0.4)
        ta.save(f'/home/user/forge/videos/portal-short/voices/cb/{k}_ex{ex}.wav', w, m.sr); print(k, ex, flush=True)
