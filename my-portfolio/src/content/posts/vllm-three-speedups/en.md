---
title: "Is vLLM 5× faster than Hugging Face? I got three answers"
summary: "Same model, same type of GPU, same batch size. The speed-up came out as 5.06×, 3.56× and 1.43×."
note: "check what it's compared with"
date: 2026-12-14
project: vllm-pagedattention-benchmark
tone: amber
---

I measured how much faster vLLM generates text than Hugging Face Transformers, using Qwen2.5-1.5B-Instruct on a Tesla T4. At a batch size of 32, I got three answers:

| Compared with | Hugging Face (tok/s) | vLLM (tok/s) | Speed-up |
| --- | --- | --- | --- |
| The run labelled "Transformers" | 173.45 | 877.69 | **5.06×** |
| The run labelled "generate()" | 613.65 | 877.69 | **1.43×** |
| A newer notebook | 241.09 | 858.60 | **3.56×** |

I could put "5× faster" in a headline and point to a real measurement. I could do the same with 1.4×.

## The baseline moved, not vLLM

Look down the vLLM column: 878 and 859 tokens per second, almost the same. The Hugging Face column goes from 173 to 614.

A speed-up is one number divided by another. When it jumps around, check the bottom one. Mine came from separate sessions without pinned versions, and the first two rows even combine Hugging Face runs from Kaggle with a vLLM run from Colab. Both had a T4, but that doesn't make them the same machine.

## Smaller batches tell a different story

At a batch size of 16, the same three comparisons give 2.53×, 0.83× and 0.70×. In two of them, Hugging Face was faster.

vLLM is built to keep a GPU busy with many requests at once. With only a few, there is less for it to organise. My runs fit that picture, but they don't prove it, because I didn't separate its memory handling from its scheduling or anything else.

## Count the same tokens

The newer notebook had a quieter problem. For Hugging Face it counted every token in the output, and that output includes the prompt. For vLLM it counted only the new ones.

With 12 prompt tokens and 64 new ones, this made Hugging Face look about 19% faster than it was. The raw file gives 3.00×. Counting only new tokens on both sides gives 3.56×, which is the number in the table.

## Before you quote a speed-up

- **Name the baseline.** "5× faster" is half a sentence.
- **Give the batch size.** One setting can't stand in for all of them.
- **Run the baseline more than once.** It deserves as much care as the thing you want to show off.
- **Count the same thing on both sides.**

So, is vLLM faster? In my runs at batch 32, yes, every time. How much faster is a question about the other side.

The [project page](/Portfolio/projects/vllm-pagedattention-benchmark) has the recorded numbers for the first two runs and a small tool for trying each batch size.
