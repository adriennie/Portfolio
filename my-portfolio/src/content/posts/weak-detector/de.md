---
title: "Mein Detektor übersah 99,7 % der Probleme"
summary: "Ich habe ein schnelles Werkzeug gebaut, das Probleme in Logdateien findet. Es fand eins von 304. Dann habe ich die Lösungen geprüft."
note: "aber sehr schnell"
date: 2026-12-20
project: log-triage
---

Server schreiben Zeile für Zeile in Logdateien, was sie tun. Geht etwas kaputt, steht die Antwort meistens darin, zwischen Tausenden Zeilen, in denen alles in Ordnung ist. Ich habe ein Werkzeug gebaut, das die wichtigen Zeilen finden soll.

Es liest rund 5.800 Zeilen pro Sekunde und braucht kaum Speicher. Dann habe ich nachgesehen, was es gefunden hat:

| Was ich gezählt habe | Anzahl |
| --- | --- |
| Als Problem markierte Zeilen | 304 |
| Von meinem Werkzeug gemeldet | 24 |
| Davon als Problem markiert | **1** |

Nichts zu tun wäre besser gewesen. Mein Werkzeug war „zu 84 % genau“. Wer nie etwas meldet, kommt auf 85 %, weil im Log fast alles in Ordnung ist.

## Es suchte nach dem Falschen

Mein Detektor nutzt ein verbreitetes Verfahren (einen Isolation Forest), das nach Ungewöhnlichem sucht. Ich dachte, Probleme seien ungewöhnlich. In diesen Daten sind sie es nicht.

Fast alle 304 Probleme sind dieselben zwei Meldungen, 224-mal und 80-mal. Manche harmlosen Meldungen kommen dagegen nur ein paar Mal vor. Wer nach Seltenem sucht, meldet diese und läuft an den anderen vorbei.

Die 80 waren Warnungen, in denen das Wort „exception“ steht. Eine einfache Textsuche hätte 80 Probleme gefunden. Mein Modell fand eins.

## Es hatte auch fast nichts zum Vergleichen

Das Verfahren soll Gruppen von Zeilen vergleichen: alles, was mit einer Datei passiert ist, der Reihe nach. Ein fehlender oder doppelter Schritt sollte dann auffallen.

Getestet habe ich aber mit einer Stichprobe von 2.000 Zeilen, und die gehören zu 1.994 verschiedenen Gruppen. Fast jede Gruppe hatte nur eine Zeile. Es gab keine Reihenfolge zum Vergleichen. Gemerkt habe ich das erst beim Nachzählen.

## Dann habe ich die Lösungen geprüft

Dass fast alle Probleme aus zwei Arten von Meldungen bestehen, kam mir verdächtig vor. Also wollte ich wissen, woher meine Labels stammen.

Es sind nicht die offiziellen. Die beurteilen die ganze Geschichte einer Datei und gibt es nur für den vollständigen Datensatz, nicht für diese kleine Stichprobe. Bei meiner Datei stand keine Quelle. Und eine einzige Regel ergibt alle 1.994 Labels: Steht in einer Zeile „Got exception“ oder „NameSystem.delete“, gilt sie als Problem.

Die einfache Suche war also nicht nur besser als mein Modell. Sie war die Lösung. Mein Test zeigt, dass mein Detektor einer Textsuche widerspricht. Wie gut er echte Fehler findet, zeigt er nicht.

## Der perfekte Wert, dem ich nicht traue

Mein Werkzeug prüft auch seine Quellen: Jede Erklärung muss auf eine Zeile verweisen, die es gibt. Das klappte in 24 von 24 Fällen.

Das klingt gut, bis man weiß, dass noch gar keine KI die Erklärungen schreibt. Mein Code setzt einen festen Satz ein und verweist auf eine Zeile, die er gerade gelesen hat. Natürlich gibt es die. Die Prüfung ist bereit für ein Sprachmodell, musste bisher aber noch keins ertappen.

## Was ich als Nächstes tun würde

- **Offizielle Labels und vollständige Logs nehmen,** damit jede Gruppe eine Geschichte zum Vergleichen hat.
- **Aufschreiben, woher jedes Label kommt,** bevor ich damit etwas messe.
- **Mit einer einfachen Suche anfangen.** Ein Modell muss erst einmal besser sein als sie.
- **Ein echtes Sprachmodell anschließen** und sehen, ob meine Prüfung standhält.

Tempo, Speicher und Quellenangaben hatte ich gemessen, und alles sah gut aus. Ob das Werkzeug funktioniert und ob mein Test das überhaupt zeigen kann, habe ich mich zuletzt gefragt. Es hätte die erste Frage sein sollen.
