---
title: "My detector missed 99.7% of the problems"
summary: "I built a fast tool that finds problems in log files. It found one out of 304. Then I checked the answer key."
note: "but it was very fast"
date: 2026-12-20
project: log-triage
---

Servers write down what they do, line by line, in log files. When something breaks, the answer is usually in there, between thousands of lines saying that everything is fine. I built a tool to find the lines that matter.

It reads about 5,800 lines per second and barely uses any memory. Then I checked what it found:

| What I counted | Number |
| --- | --- |
| Lines labelled as problems | 304 |
| Things my tool flagged | 24 |
| Labelled problems among them | **1** |

Doing nothing would have scored better. My tool was "84% accurate". A tool that never flags anything gets 85%, because most of the log is fine.

## It was looking for the wrong thing

My detector uses a common method (an isolation forest) that looks for whatever is unusual. I assumed that problems are unusual. In this data, they aren't.

Almost all 304 problems are the same two messages, repeated 224 and 80 times. Some harmless messages appear only a handful of times. If you look for rare things, you flag those and walk past the rest.

The 80 were warnings with the word "exception" in them. A simple text search would have found 80 problems. My model found one.

## It also had almost nothing to look at

The method is meant to compare groups of lines: everything that happened to one file, in order. A missing step, or one that happens twice, should stand out.

But I tested on a 2,000-line sample, and the lines in it belong to 1,994 different groups. Nearly every group had one line. There was no order to compare. I only noticed when I counted.

## Then I checked the answer key

Two kinds of message making up nearly all the problems looked suspicious. So I tried to find out where my labels came from.

They aren't the official ones. The dataset's authors judge the whole history of a file, and publish labels for the full dataset, not for this small sample. My label file had no source. And one rule reproduces all 1,994 labels: if a line says "Got exception" or "NameSystem.delete", call it a problem.

So the simple search didn't just beat my model. It was the answer key. My test shows that my detector disagrees with a text search. It doesn't show how well it finds real faults.

## The perfect score I don't trust

My tool also checks its sources: every explanation has to point to a line that exists. It passed 24 out of 24.

That sounds great until you know that no AI writes the explanations yet. My code fills in a fixed sentence and points to a line it just read. Of course the line exists. The check is ready for a language model, but so far it has never had to catch one.

## What I'd do next

- **Use the official labels and complete logs,** so each group has a story to compare.
- **Write down where every label comes from,** before I measure anything with it.
- **Start with a simple search.** A model has to beat it before it earns its place.
- **Connect a real language model,** and see whether my check holds up.

I had measured speed, memory and citations, and they all looked good. The question of whether the tool works, and whether my test could even tell me, came last. It should have come first.
