---
title: "Why my denoiser turned everything black"
summary: "My network learned to delete the stars along with the noise, and the score still went up."
note: "the score said it was fine"
date: 2026-12-14
project: astronomical-image-processing
tone: violet
---

I trained a small network to remove noise from telescope images. It returned a black rectangle. Every time, for every image.

The odd part is that the score said it was working.

## Black is a good guess

Telescope images are mostly dark sky. In the dataset I used, 58% of the pixel values are close to black. I trained the network to keep its mean squared error small, so it was judged on the average distance between its output and the clean image.

If most of the picture is black, "black" is already close. Getting the stars right takes real work and improves that average only a little. So the network found the easy answer and stayed there. The validation loss stopped moving almost at once and stayed flat for the rest of the training.

## The score that fell for it

The usual score for this task, PSNR, is calculated from that same error. Here it is for 852 test images:

| Method | PSNR (dB) | SSIM |
| --- | --- | --- |
| Noisy image, untouched | 16.62 | 0.108 |
| **My network, all black** | **21.96** | **0.098** |
| Median filter | 24.86 | 0.340 |
| Non-local means | 25.30 | 0.517 |

By PSNR, a black rectangle beats the noisy photo by more than 5 dB. The photo has the stars in it. The rectangle doesn't.

SSIM compares structure instead, and it puts the black image last. The two simple filters, which need no training at all, beat my network on both scores.

## What fixed it

I ran the experiment again with a different network, a small residual U-Net. Four things changed:

1. **It predicts the noise, not the image.** The prediction is then subtracted from the input. Predicting nothing now returns the noisy photo instead of a black one.
2. **It has skip connections,** so small details such as stars can bypass the narrow middle of the network.
3. **It uses batch normalisation,** which steadies the training.
4. **It sees fresh noise in every batch,** so it can't memorise one noisy copy.

The new network reached 30.68 dB and an SSIM of 0.710 on the same test images. That is better than the best simple filter on both scores.

I changed all four at once, so I can't tell you which one did it. Testing them separately is next. It is also a single run, with noise I added myself rather than real telescope noise.

## What I do now

- **Look at the pictures first.** The black outputs were in my notebook the whole time.
- **Score something silly.** A black image and the untouched input belong in every results table. If a model can't beat them, the number means nothing.
- **Use a second metric that fails differently.** PSNR missed this one. SSIM didn't.

The [project page](/Portfolio/projects/astronomical-image-processing) has the rest of the story, including the parts of my first version that were wrong for other reasons.
