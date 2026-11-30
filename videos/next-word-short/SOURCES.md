# Sources — "How ChatGPT Picks the Next Word" (checked 2026-11-30)
| Claim | Source / reasoning |
|---|---|
| Every reply is built one word at a time | Language models generate autoregressively, one token at a time: Brown et al., "Language Models are Few-Shot Learners" (2020); OpenAI docs ("tokens"). "Word" = token (simplification). |
| It reads everything so far, then scores every word that could come next | At each step the model outputs a probability for every token in its vocabulary given all earlier text (softmax over the vocabulary; same paper). |
| Mat 62% / Rug 21% / Moon 0.01% | Example numbers, labelled "(example numbers)" on screen. |
| It picks one, usually a top one, but not always → same question, different answers | Sampling with temperature / top-p: OpenAI API reference ("temperature": higher values make output more random). ChatGPT samples, so re-asking can give a different reply. |
| Dozens of times a second | Typical output speed of chat models is ~50–150 tokens/second (Artificial Analysis model leaderboards, 2025–2026). |
| A tiny person typing / Otto under the desk | Joke (Otto's theory). |
