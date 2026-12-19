---
title: "Ist vLLM 5× schneller als Hugging Face? Ich habe drei Antworten"
summary: "Gleiches Modell, gleicher GPU-Typ, gleiche Batchgröße. Gemessen habe ich 5,06×, 3,56× und 1,43×."
note: "schneller als was genau?"
date: 2026-12-14
project: vllm-pagedattention-benchmark
---

vLLM ist Software, mit der Sprachmodelle schnell laufen sollen. Ich wollte wissen, wie viel schneller sie ist als Hugging Face Transformers. Also habe ich dasselbe kleine Modell (Qwen2.5-1.5B-Instruct) mit beiden laufen lassen, auf dem gleichen GPU-Typ (Tesla T4) und mit 32 Anfragen gleichzeitig.

Heraus kamen drei Antworten:

| Vergleich | Hugging Face (Tokens/s) | vLLM (Tokens/s) | Faktor |
| --- | --- | --- | --- |
| Erster Hugging-Face-Lauf | 173 | 878 | **5,06×** |
| Zweiter Hugging-Face-Lauf | 614 | 878 | **1,43×** |
| Neues Notebook, beide in einer Sitzung | 241 | 859 | **3,56×** |

Ich könnte „5× schneller“ in eine Überschrift schreiben und auf eine echte Messung zeigen. Mit 1,4× ginge das genauso.

## An vLLM lag es nicht

In der vLLM-Spalte stehen 878 und 859, also fast dasselbe. Hugging Face reicht von 173 bis 614.

Ein solcher Faktor ist eine Zahl geteilt durch eine andere, und meine untere Zahl sprang wild umher. Das Problem waren die ersten beiden Zeilen: Dort habe ich Hugging-Face-Läufe auf Kaggle mit einem vLLM-Lauf auf Colab verglichen, ohne die Softwareversionen festzulegen. Die GPU hieß gleich. Der Rest musste nicht übereinstimmen.

Am meisten traue ich deshalb der dritten Zeile. Beide liefen in einer Sitzung, und die Versionen sind notiert.

## Dann fand ich einen Zählfehler

In diesem neuen Notebook zählte bei Hugging Face jedes Token der Ausgabe, und die enthält auch die Frage. Bei vLLM zählten nur die neuen.

Dadurch sah Hugging Face rund 19 % schneller aus, als es war. So wie aufgezeichnet ergibt sich 3,0×. Zählt man auf beiden Seiten gleich, sind es 3,56×. Ein Lauf, zwei Zahlen, und der einzige Unterschied ist, was ich gezählt habe.

## Bei weniger Anfragen verlor vLLM

Bei 16 Anfragen gleichzeitig ergibt dasselbe Notebook 0,70×. Hugging Face war schneller.

vLLM ist dafür gebaut, eine GPU mit vielen Anfragen gleichzeitig auszulasten. Dass es gerade dann glänzt, passt also. Ich habe aber jede Einstellung nur einmal gemessen und kann deshalb nicht sagen, ab wann genau es gewinnt.

## Was ich bei „5× schneller“ frage

- **Schneller als was?** Neben einem langsamen Vergleichswert sieht alles gut aus.
- **Bei welcher Last?** In meinem neuen Notebook gewann bei 32 Anfragen vLLM, bei 16 Hugging Face.
- **Was wird gezählt?** Auf beiden Seiten muss es dasselbe sein.
- **Wie viele Läufe?** Bei mir war es einer pro Einstellung. Das reicht nicht, um sicher zu sein.

Ist vLLM also schneller? Bei 32 Anfragen gleichzeitig ja, in allen drei Vergleichen. Um wie viel? Ich würde sagen, ungefähr 3×, und dann würde ich es erklären.
