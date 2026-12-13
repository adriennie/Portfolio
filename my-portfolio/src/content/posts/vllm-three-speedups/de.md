---
title: "Ist vLLM 5× schneller als Hugging Face? Ich habe drei Antworten"
summary: "Gleiches Modell, gleicher GPU-Typ, gleiche Batchgröße. Heraus kamen 5,06×, 3,56× und 1,43×."
note: "womit wird verglichen?"
date: 2026-12-14
project: vllm-pagedattention-benchmark
tone: amber
---

Ich habe gemessen, wie viel schneller vLLM Text erzeugt als Hugging Face Transformers, mit Qwen2.5-1.5B-Instruct auf einer Tesla T4. Bei Batchgröße 32 kamen drei Antworten heraus:

| Verglichen mit | Hugging Face (tok/s) | vLLM (tok/s) | Faktor |
| --- | --- | --- | --- |
| dem Lauf „Transformers“ | 173,45 | 877,69 | **5,06×** |
| dem Lauf „generate()“ | 613,65 | 877,69 | **1,43×** |
| einem neueren Notebook | 241,09 | 858,60 | **3,56×** |

Ich könnte „5× schneller“ in eine Überschrift schreiben und auf eine echte Messung zeigen. Mit 1,4× ginge das genauso.

## Der Vergleichswert schwankt, nicht vLLM

In der vLLM-Spalte stehen 878 und 859 Tokens pro Sekunde, also fast dasselbe. Die Hugging-Face-Spalte reicht von 173 bis 614.

Ein solcher Faktor ist eine Zahl geteilt durch eine andere. Wenn er springt, lohnt sich der Blick auf die untere. Meine Werte stammen aus getrennten Sitzungen ohne festgeschriebene Versionen, und die ersten beiden Zeilen verbinden sogar Hugging-Face-Läufe auf Kaggle mit einem vLLM-Lauf auf Colab. Beide hatten eine T4, aber das macht sie nicht zum selben Rechner.

## Kleinere Batches erzählen etwas anderes

Bei Batchgröße 16 ergeben dieselben drei Vergleiche 2,53×, 0,83× und 0,70×. In zwei davon war Hugging Face schneller.

vLLM ist dafür gebaut, eine GPU mit vielen Anfragen gleichzeitig auszulasten. Bei wenigen gibt es weniger zu organisieren. Meine Läufe passen zu diesem Bild, beweisen es aber nicht, denn ich habe die Speicherverwaltung nicht vom Scheduling und allem anderen getrennt.

## Dieselben Tokens zählen

Das neuere Notebook hatte ein unauffälligeres Problem. Bei Hugging Face zählte es alle Tokens der Ausgabe, und die enthält auch den Prompt. Bei vLLM zählte es nur die neuen.

Mit 12 Prompt-Tokens und 64 neuen sah Hugging Face dadurch rund 19 % schneller aus, als es war. Die Rohdaten ergeben 3,00×. Zählt man auf beiden Seiten nur neue Tokens, sind es 3,56×. Diese Zahl steht in der Tabelle.

## Bevor man einen Faktor nennt

- **Den Vergleichswert nennen.** „5× schneller“ ist nur ein halber Satz.
- **Die Batchgröße angeben.** Eine Einstellung steht nicht für alle.
- **Den Vergleichswert mehrmals messen.** Er verdient so viel Sorgfalt wie das, was man zeigen will.
- **Auf beiden Seiten dasselbe zählen.**

Ist vLLM also schneller? In meinen Läufen bei Batch 32 ja, jedes Mal. Wie viel schneller, hängt von der anderen Seite ab.

Auf der [Projektseite](/Portfolio/de/projects/vllm-pagedattention-benchmark) stehen die Werte der ersten beiden Läufe und ein kleines Werkzeug, mit dem sich jede Batchgröße ausprobieren lässt.
