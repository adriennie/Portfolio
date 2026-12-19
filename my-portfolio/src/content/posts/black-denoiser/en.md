---
title: "Why my denoiser turned everything black"
summary: "I wrote a paper about a network that cleans up telescope images. Then I looked at the images."
note: "the score said it was fine"
date: 2026-12-14
project: astronomical-image-processing
---

For a university project, I trained a small network to remove noise from telescope images. I wrote a paper about it, with good-looking scores. Later I went back to the notebook and looked at what the network had actually produced.

It was a black rectangle. The same one for every image.

![Three telescope images in five columns: noisy, non-local means, my network, the second network, and clean. My network’s column is completely black.](/Portfolio/projects/astronomical-image-processing/denoising-samples.jpg)

*“CAE” is my network. “Clean” is what it should have produced. “Res-U-Net-16” is the one I trained later.*

## Why black?

Because black was nearly right. Telescope images are mostly dark sky: in my dataset, 58% of the pixels are close to black. I trained the network to keep its average error small, and an all-black image already has a small average error. Finding the stars is much harder and barely improves that number.

So the network took the easy way out, and stopped learning almost at once.

## Why didn't the score catch it?

I ran everything again on 852 test images, this time with every number calculated by the code. (In the first version, I had typed some in by hand. That is its own lesson.)

| Method | PSNR (dB) | SSIM |
| --- | --- | --- |
| Noisy image, untouched | 16.62 | 0.108 |
| **My network, all black** | **21.96** | **0.098** |
| Best simple filter | 25.30 | 0.517 |

Higher is better in both columns. PSNR, the usual score for this task, is built on the same average error, so it falls for the same trick. It rates a black rectangle 5 dB above a photo where you can see the stars.

SSIM compares structure instead, and puts the black image last. And a simple filter that needs no training at all beat my network on both.

## What fixed it

I trained a different network, a small residual U-Net. The change I like most is that it predicts the noise, not the image, and then subtracts it. If it gets lazy and predicts nothing, you get the noisy photo back, not a black one.

I also gave it shortcuts for small details such as stars, steadier training (batch normalisation), and fresh noise in every batch.

It reached 30.68 dB and an SSIM of 0.710, better than the best filter on both. You can see it in the fourth column above.

I don't know which of the four changes did it, because I made them all at once. It is also one run, with noise I added myself, not real telescope noise.

## What I do differently now

- **I look at the output before the score.** The black images were in my notebook the whole time.
- **I put a silly answer in the table.** If my model can't clearly beat a black image, its score means nothing.
- **I use two scores that fail in different ways.** One of them fell for it here. The other didn't.
