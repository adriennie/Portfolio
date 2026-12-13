---
title: "Warum mein Entrauscher alles schwarz machte"
summary: "Mein Netz lernte, mit dem Rauschen auch die Sterne zu löschen, und der Messwert stieg trotzdem."
note: "laut Messwert alles bestens"
date: 2026-12-14
project: astronomical-image-processing
tone: violet
---

Ich habe ein kleines Netz trainiert, das Rauschen aus Teleskopbildern entfernen sollte. Zurück kam ein schwarzes Rechteck. Jedes Mal, für jedes Bild.

Das Seltsame daran: Laut Messwert funktionierte es.

## Schwarz ist gut geraten

Teleskopbilder zeigen vor allem dunklen Himmel. In meinem Datensatz sind 58 % der Pixelwerte fast schwarz. Trainiert habe ich mit dem mittleren quadratischen Fehler, also mit dem durchschnittlichen Abstand zwischen der Ausgabe und dem sauberen Bild.

Wenn das Bild überwiegend schwarz ist, liegt „schwarz“ schon nah dran. Die Sterne richtig zu treffen ist viel Arbeit und verbessert den Durchschnitt nur wenig. Also fand das Netz die bequeme Antwort und blieb dabei. Der Validierungsverlust bewegte sich fast sofort nicht mehr und blieb bis zum Ende des Trainings gleich.

## Der Messwert, der darauf hereinfiel

PSNR, der übliche Messwert für diese Aufgabe, wird aus genau diesem Fehler berechnet. So sieht er für 852 Testbilder aus:

| Methode | PSNR (dB) | SSIM |
| --- | --- | --- |
| Verrauschtes Bild, unverändert | 16,62 | 0,108 |
| **Mein Netz, ganz schwarz** | **21,96** | **0,098** |
| Medianfilter | 24,86 | 0,340 |
| Non-Local Means | 25,30 | 0,517 |

Nach PSNR schlägt ein schwarzes Rechteck das verrauschte Foto um mehr als 5 dB. Auf dem Foto sind die Sterne zu sehen. Auf dem Rechteck nicht.

SSIM vergleicht stattdessen Strukturen und setzt das schwarze Bild auf den letzten Platz. Die beiden einfachen Filter, die gar kein Training brauchen, sind bei beiden Werten besser als mein Netz.

## Was geholfen hat

Ich habe das Experiment mit einem anderen Netz wiederholt, einem kleinen Residual-U-Net. Vier Dinge sind anders:

1. **Es sagt das Rauschen voraus, nicht das Bild.** Die Vorhersage wird dann von der Eingabe abgezogen. Wer nichts vorhersagt, bekommt jetzt das verrauschte Foto zurück statt eines schwarzen.
2. **Es hat Skip-Verbindungen.** Kleine Details wie Sterne können so die enge Mitte des Netzes umgehen.
3. **Es nutzt Batch-Normalisierung,** die das Training stabiler macht.
4. **Es sieht in jedem Batch neues Rauschen** und kann deshalb keine einzelne verrauschte Kopie auswendig lernen.

Das neue Netz erreichte auf denselben Testbildern 30,68 dB und einen SSIM von 0,710. Damit liegt es bei beiden Werten vor dem besten einfachen Filter.

Ich habe alle vier Dinge auf einmal geändert und kann deshalb nicht sagen, welches davon entscheidend war. Als Nächstes teste ich sie einzeln. Außerdem ist es ein einziger Lauf, mit selbst hinzugefügtem statt echtem Teleskoprauschen.

## Was ich jetzt anders mache

- **Zuerst die Bilder ansehen.** Die schwarzen Ausgaben standen die ganze Zeit in meinem Notebook.
- **Etwas Albernes mitmessen.** Ein schwarzes Bild und die unveränderte Eingabe gehören in jede Ergebnistabelle. Ist ein Modell nicht besser, sagt die Zahl nichts aus.
- **Einen zweiten Messwert nehmen, der anders versagt.** PSNR hat das hier übersehen, SSIM nicht.

Auf der [Projektseite](/Portfolio/de/projects/astronomical-image-processing) steht der Rest der Geschichte, auch die Teile meiner ersten Version, die aus anderen Gründen falsch waren.
