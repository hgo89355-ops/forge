# Sources — "How AI Actually Works in 30 Seconds" (checked 2026-11-30)
| Claim on screen / in voice | Source / reasoning |
|---|---|
| It read more text than you could read in thousands of lifetimes | Meta, "Introducing Meta Llama 3" (Apr 2024): trained on 15 trillion tokens (≈ 11 trillion words). One lifetime of reading = 250 words/min × 8 h/day × 365 × 70 years ≈ 3 billion words → ≈ 3,600 lifetimes. On screen the counter stops near 3,000 ("thousands" ✓). |
| One guessing game: hide the next word and guess it | Next-word (next-token) prediction is the pre-training objective: Radford et al., "Improving Language Understanding by Generative Pre-Training" (OpenAI, 2018); Brown et al., "Language Models are Few-Shot Learners" (2020). |
| Billions of tiny dials turned by every wrong guess | The dials = parameters (weights); GPT-3 has 175 billion (Brown et al. 2020). Training nudges them after each wrong prediction (gradient descent / backpropagation). |
| It doesn't look answers up; it predicts them one word at a time | Same papers: output is generated token by token from predicted probabilities (no lookup, unless a search tool is added; simplification noted). |
| That's why it sometimes makes things up | OpenAI, "Why language models hallucinate" (Sep 2025): next-word training rewards a confident guess over "I don't know". |
| The Moon made of cheese | Joke: the essay is Otto's made-up example, shown being marked F. |
Simplification: "word" stands for "token" (word pieces).
