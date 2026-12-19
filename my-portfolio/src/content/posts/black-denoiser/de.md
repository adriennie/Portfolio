---
title: "Warum mein Entrauscher alles schwarz machte"
summary: "Ich habe eine Arbeit über ein Netz geschrieben, das Teleskopbilder säubert. Dann habe ich mir die Bilder angesehen."
note: "laut Messwert alles bestens"
date: 2026-12-14
project: astronomical-image-processing
---

Für ein Uniprojekt habe ich ein kleines Netz trainiert, das Rauschen aus Teleskopbildern entfernen sollte. Ich habe eine Arbeit darüber geschrieben, mit guten Werten. Später habe ich das Notebook wieder geöffnet und mir angesehen, was das Netz wirklich ausgegeben hatte.

Ein schwarzes Rechteck. Bei jedem Bild dasselbe.

![Drei Teleskopbilder in fünf Spalten: verrauscht, Non-Local Means, mein Netz, das zweite Netz und sauber. Die Spalte meines Netzes ist komplett schwarz.](/Portfolio/projects/astronomical-image-processing/denoising-samples.jpg)

*„CAE“ ist mein Netz. „Clean“ ist das Ziel. „Res-U-Net-16“ habe ich später trainiert.*

## Warum schwarz?

Weil Schwarz fast richtig war. Teleskopbilder zeigen vor allem dunklen Himmel: In meinem Datensatz sind 58 % der Pixel fast schwarz. Das Netz sollte seinen durchschnittlichen Fehler klein halten, und der ist bei einem ganz schwarzen Bild schon klein. Die Sterne zu finden ist viel schwerer und verbessert diese Zahl kaum.

Also nahm das Netz den bequemen Weg und lernte fast sofort nichts mehr dazu.

## Warum fiel das beim Messwert nicht auf?

Ich habe alles noch einmal mit 852 Testbildern laufen lassen, und diesmal hat der Code jede Zahl berechnet. (In der ersten Version hatte ich einige von Hand eingetippt. Auch daraus habe ich gelernt.)

| Methode | PSNR (dB) | SSIM |
| --- | --- | --- |
| Verrauschtes Bild, unverändert | 16,62 | 0,108 |
| **Mein Netz, ganz schwarz** | **21,96** | **0,098** |
| Bester einfacher Filter | 25,30 | 0,517 |

In beiden Spalten ist mehr besser. PSNR, der übliche Messwert für diese Aufgabe, beruht auf demselben durchschnittlichen Fehler und fällt deshalb auf denselben Trick herein. Ein schwarzes Rechteck liegt damit 5 dB vor einem Foto, auf dem die Sterne zu sehen sind.

SSIM vergleicht stattdessen Strukturen und setzt das schwarze Bild auf den letzten Platz. Und ein einfacher Filter, der gar kein Training braucht, war bei beiden Werten besser als mein Netz.

## Was geholfen hat

Ich habe ein anderes Netz trainiert, ein kleines Residual-U-Net. Am besten gefällt mir diese Änderung: Es sagt das Rauschen voraus, nicht das Bild, und zieht es dann ab. Macht es sich bequem und sagt nichts voraus, kommt das verrauschte Foto zurück und kein schwarzes.

Dazu kamen Abkürzungen für kleine Details wie Sterne, ein stabileres Training (Batch-Normalisierung) und neues Rauschen in jedem Batch.

Das neue Netz erreichte 30,68 dB und einen SSIM von 0,710, bei beiden Werten mehr als der beste Filter. Oben ist es in der vierten Spalte zu sehen.

Welche der vier Änderungen entscheidend war, weiß ich nicht, denn ich habe alle auf einmal gemacht. Außerdem ist es ein einziger Lauf, mit selbst hinzugefügtem statt echtem Teleskoprauschen.

## Was ich jetzt anders mache

- **Ich sehe mir erst die Ausgabe an, dann den Messwert.** Die schwarzen Bilder standen die ganze Zeit in meinem Notebook.
- **Ich nehme eine alberne Antwort in die Tabelle auf.** Ist mein Modell nicht klar besser als ein schwarzes Bild, sagt sein Wert nichts aus.
- **Ich nutze zwei Messwerte, die verschieden versagen.** Einer fiel hier darauf herein, der andere nicht.
