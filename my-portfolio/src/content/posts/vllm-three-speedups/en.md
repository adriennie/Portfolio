---
title: "Is vLLM 5× faster than Hugging Face? I got three answers"
summary: "Same model, same type of GPU, same batch size. I measured 5.06×, 3.56× and 1.43×."
note: "faster than what, exactly?"
date: 2026-12-14
project: vllm-pagedattention-benchmark
---

vLLM is software for running language models quickly. I wanted to know how much quicker it is than plain Hugging Face Transformers, so I ran the same small model (Qwen2.5-1.5B-Instruct) with both, on the same type of GPU (a Tesla T4), answering 32 requests at a time.

I got three answers:

| Comparison | Hugging Face (tokens/s) | vLLM (tokens/s) | Speed-up |
| --- | --- | --- | --- |
| First Hugging Face run | 173 | 878 | **5.06×** |
| Second Hugging Face run | 614 | 878 | **1.43×** |
| New notebook, both in one session | 241 | 859 | **3.56×** |

I could write "5× faster" in a headline and point to a real measurement. I could do the same with 1.4×.

## vLLM wasn't the part that changed

Look at the vLLM column: 878 and 859, almost the same. Hugging Face goes from 173 to 614.

A speed-up is one number divided by another, and my bottom number was all over the place. The first two rows were the problem: I compared Hugging Face runs from Kaggle with a vLLM run from Colab, without fixing the software versions. The GPU had the same name. The rest of the setup didn't have to match.

So I trust the third row most. Both ran in one session, with the versions written down.

## Then I found a counting mistake

In that new notebook, Hugging Face got credit for every token in the output, and the output includes the question. vLLM only got credit for the new ones.

That made Hugging Face look about 19% faster than it was. As recorded, the speed-up is 3.0×. Counted the same way on both sides, it is 3.56×. One run, two numbers, and the only difference is what I counted.

## With fewer requests, vLLM lost

With 16 requests at a time, the same notebook gives 0.70×. Hugging Face was faster.

vLLM is built to keep a GPU busy with many requests at once, so it makes sense that it shines when there are many. But I only ran each setting once, so I can't say exactly where it starts to win.

## What I ask when I see "5× faster"

- **Faster than what?** A slow baseline makes anything look good.
- **At what load?** In my new notebook, 32 requests and 16 requests had opposite winners.
- **Counting what?** Both sides have to count the same thing.
- **How many runs?** Mine was one per setting, which is not enough to be sure.

So, is vLLM faster? With 32 requests at a time, yes, in all three comparisons. By how much? I'd say about 3×, and then I'd explain.
