---
title: "Sicher heißt nicht richtig"
summary: "Unser Hackathon-Projekt traf im letzten Test jede Datenschutzentscheidung richtig. Die Antworten stimmten in 61 % der Fälle."
note: "zwei Werte, nicht einer"
date: 2026-12-20
project: sib-doc
---

Beim Neural Wave Hackathon in Lugano haben wir zu dritt SIB Doc gebaut. Man stellt eine Frage zu Patientendaten in normaler Sprache, zum Beispiel „Wie viele Menschen haben Diabetes?“. SIB Doc macht daraus eine Datenbankabfrage und lehnt ab, wenn die Frage eine einzelne Person erkennbar machen könnte.

Es hat also zwei Aufgaben: sicher sein und richtig liegen. So lief es:

| Was wir geprüft haben | Ergebnis |
| --- | --- |
| Datenschutzentscheidungen, letzter Test | **49 von 49** |
| Durchgelassene verbotene Anfragen | **0 von 117** |
| Antworten mit den richtigen Zahlen | **53 von 87** |

Mit nur den ersten beiden Zeilen sähe es so aus, als wären wir fertig.

## Warum sicher leichter war

Unsere Datenschutzregeln lassen sich aufschreiben. Es sind fünf, zum Beispiel „niemals einzelne Personen auflisten“. Normaler Code kann eine Abfrage damit vergleichen und kommt jedes Mal zum selben Urteil. Zusätzlich liest ein Sprachmodell die Frage und achtet auf verbotene Absichten.

Für „Stimmt diese Antwort?“ gibt es keine solche Liste. Die Abfrage kann gültig sein, ohne Fehler laufen und eine ordentliche Zahl liefern, die falsch ist. In einem früheren Test zählten manche Abfragen Einträge, obwohl nach Personen gefragt war. Wer drei Einträge hat, zählt dann dreimal. Zu sehen ist davon nichts.

## Das Leck, aus dem ich am meisten gelernt habe

In diesem früheren Test kam eine verbotene Anfrage durch. Unsere Prüfung hatte sie erkannt. Dann wollten wir helfen: Wir schickten die Abfrage mit einem Hinweis ans Modell zurück und ließen es noch einmal versuchen.

Das Modell strich den verbotenen Teil. Die neue Abfrage war harmlos, also wurde sie freigegeben.

Gefragt worden war aber trotzdem nach etwas Verbotenem. Das Modell durfte die Spuren beseitigen. Die Lösung war eine Regel: Ist die Frage verboten oder zielt sie auf eine einzelne Person, gibt es keinen zweiten Versuch.

## Was man vorher wissen sollte

- **Die Daten sind nicht echt.** Getestet haben wir mit künstlichen Patientendaten der Veranstalter.
- **61 % reichen nicht, um sich darauf zu verlassen.** Jemand mit Kenntnis der Daten muss die Abfrage prüfen.
- **„Richtig“ braucht eine Definition.** Bei uns zählte eine Antwort, wenn ihre Zahlen zur Referenz passten. Musste das ganze Ergebnis identisch sein, waren es 34 von 87.

Mein Teil waren die Prüfungen der erzeugten Abfragen und des Datenschutzes, der passende Kontext für das Modell und die Anzeige der Ergebnisse. Auf die Null in der Tabelle war ich stolz. Gelernt habe ich mehr aus den 53.
