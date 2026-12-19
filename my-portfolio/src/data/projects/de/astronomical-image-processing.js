export default {
  title: "Astronomische Bilder: Entrauschen und Erkennen",
  subtitle: "Lernprojekt · Deep Learning (2024 – 2025)",
  tagline: "Ein Convolutional Autoencoder und ein kleiner Detektor im YOLO-Stil für verrauschte Teleskopbilder. Die ursprünglichen Ergebnisse hielten nicht stand: Diese Seite erklärt, warum, und was den Entrauscher im zweiten Anlauf repariert hat.",
  cover: { alt: "Drei Teleskopbilder in fünf Spalten: verrauscht, Non-local Means, ursprünglicher Autoencoder, Residual-U-Net und sauber. Die Spalte des ursprünglichen Autoencoders ist komplett schwarz.", caption: "CAE ist mein ursprüngliches Netz: alles schwarz. Res-U-Net-16 ist der zweite Anlauf, Clean das Ziel." },
  brief: {
    problem: "Teleskopbilder rauschen. Ich wollte sie erst bereinigen und dann Objekte in den bereinigten Bildern erkennen.",
    did: "Ich habe einen Entrauscher und einen kleinen Detektor trainiert. Später habe ich meine eigenen Ergebnisse überprüft.",
    found: "Die ursprünglichen Zahlen hielten nicht stand: Der Entrauscher gab nur Schwarz aus. Ein zweiter Anlauf mit einem besseren Netz hat ihn repariert und 30,68 dB erreicht. Für den Detektor fehlt der Nachweis weiterhin."
  },
  artifacts: {
    type: "Ursprüngliche Artefakte",
    items: ["Notebook für Training und Auswertung", "LaTeX-Manuskript (mit den ursprünglichen Zahlen)", "Abbildungen, auch die schwarzen „entrauschten“ Bilder"],
    links: [{ label: "Ursprüngliches Notebook" }, { label: "Ergebnisse des zweiten Anlaufs (CSV)" }, { label: "Notebook des zweiten Anlaufs" }]
  },
  bottlenecks: [
    {
      challenge: "Der Entrauscher lernte, Schwarz auszugeben",
      solution: "Der Validierungsverlust blieb schon in den ersten Epochen bei 0,0112 stehen und bewegte sich nie wieder. Die Bilder zeigen vor allem dunklen Himmel. Überall fast null vorherzusagen ergibt deshalb schon einen kleinen mittleren quadratischen Fehler. Die Abbildungen der Arbeit selbst zeigen schwarze „entrauschte“ Felder, und das Differenzbild |sauber − entrauscht| sieht aus wie das saubere Bild."
    },
    {
      challenge: "Die Erkennungswerte wurden nicht gemessen",
      solution: "Der Detektor wurde mit Platzhalter-Labels trainiert, die nur aus Nullen bestehen, und die angegebenen IoU-Werte stammen im Notebook aus np.random.uniform(0.4, 0.8). Die Verbesserung von 0,51 auf 0,69, in der Arbeit als Überlappung mit echten Boxen beschrieben, sagt deshalb nichts über die Erkennung aus."
    },
    {
      challenge: "Hauptergebnisse und Vergleichswerte waren eingetippt",
      solution: "Das Notebook zeichnet PSNR und SSIM je Testbild, berechnet die Mittelwerte 27,52 dB und 0,88 aber nie. Diese Werte und alle Zahlen für DnCNN, U-Net, YOLOv1 und einen einfachen Autoencoder stehen von Hand im Vergleichsdiagramm. Laut Arbeit liefen alle Vergleichsmodelle auf denselben Daten, aber das Notebook führt sie nie aus, und zwei IoU-Werte unterscheiden sich zwischen Diagramm und Arbeit. Auch für ein schwarzes Bild bleiben die Werte hoch, weil die Bilder überwiegend schwarz sind."
    }
  ],
  evaluationNotes: "Keines der ursprünglichen Ergebnisse belegt, dass die Methode funktioniert: Der Entrauscher gab nur Schwarz aus, die IoU-Werte waren zufällige Platzhalter, und die Vergleichswerte waren fest eingetragen. Die zugehörige Arbeit nennt dieselben Zahlen. Das Projekt bleibt als Lernprojekt auf dieser Seite, weil mir die Fehlersuche mehr über Evaluation beigebracht hat, als es die ursprünglichen Ergebnisse je getan hätten.",
  readmeSections: [
    {
      title: "Was gebaut wurde",
      bullets: [
        "Bilder aus dem Datensatz DeepSpaceYOLO, auf 128 × 128 verkleinert, mit künstlichem gaußschem Rauschen (σ = 0,2) als Eingabe.",
        "Ein Convolutional Autoencoder mit 49.731 Parametern (Conv2D / UpSampling2D, Sigmoid-Ausgabe), 20 Epochen mit mittlerem quadratischem Fehler trainiert.",
        "Ein kleines CNN, das ein Raster von 16 × 16 Boxen vorhersagt, gedacht als Detektor im YOLO-Stil."
      ]
    },
    {
      title: "Der zweite Anlauf: was den Entrauscher repariert hat",
      intro: "Im November 2026 habe ich das Experiment mit einem einzigen Notebook mit festem Seed wiederholt, das jede Zahl berechnet. Das ursprüngliche Netz gab wieder nur Schwarz aus. Ein kleines Residual-U-Net nicht: Es hat Skip-Verbindungen, sagt das Rauschen statt des Bildes voraus, nutzt Batch-Normalisierung und bekommt in jedem Batch neues Rauschen. Mittelwerte über 852 Testbilder:",
      table: {
        headers: ["Methode", "PSNR (dB)", "SSIM"],
        rows: [["Verrauschte Eingabe, unverändert", undefined, undefined], ["Ursprünglicher Autoencoder (ganz schwarz)", undefined, undefined], ["Medianfilter", undefined, undefined], ["Non-Local Means", undefined, undefined], ["Residual-U-Net, 119.267 Parameter", undefined, undefined]]
      }
    },
    {
      title: "Was ich gelernt habe",
      bullets: [
        "Die Ausgaben ansehen, nicht nur den Verlust. Der flache Validierungsverlust und die schwarzen Beispielbilder waren die ganze Zeit im Notebook zu sehen.",
        "Metriken wählen, bei denen eine triviale Lösung nicht gewinnt. Bei überwiegend dunklen Bildern belohnt PSNR dunkle Vorhersagen. Neben jeden Wert gehören deshalb ein schwarzes und ein unverändertes Bild als Vergleich.",
        "Platzhaltercode darf nie berichtbare Zahlen erzeugen. Zufällige Werte sollten laut scheitern oder in der Ausgabe als solche gekennzeichnet sein.",
        "Jede Zahl in einer Tabelle sollte aus einem Lauf stammen, der sich wiederholen lässt, mit Seed und Konfiguration."
      ]
    },
    {
      title: "Nächste Schritte",
      bullets: [
        "Die vier Änderungen einzeln testen. Sie wurden nur gemeinsam ausgewertet, deshalb weiß ich noch nicht, welche davon die schwarzen Bilder verhindert.",
        "Den zweiten Anlauf mit mehreren Seeds und Rauschstärken wiederholen. Es ist ein einziger gespeicherter Lauf mit künstlichem Rauschen.",
        "Die Platzhalter-Labels durch echte Annotationen ersetzen und Precision, Recall und IoU aus echten Erkennungen angeben."
      ]
    }
  ],
  architecture: `Ursprüngliche zweistufige Pipeline:
├── Eingabe: DeepSpaceYOLO-Bilder mit 128 × 128 Pixeln und künstlichem gaußschem Rauschen (σ = 0,2)
├── Entrauscher: Convolutional Autoencoder, mit MSE trainiert; gab am Ende fast nur Schwarz aus
└── Detektor: CNN mit 16 × 16 Raster, mit Null-Labels trainiert; nie an echten Boxen gemessen`,
  stats: [{ label: "Entrauscher im zweiten Anlauf", value: "30,68 dB PSNR" }, { label: "Bester klassischer Filter zum Vergleich", value: "25,30 dB PSNR" }, { label: "Ursprünglicher Entrauscher", value: "Nur schwarze Bilder" }],
  overview: "Das war mein erster Versuch einer vollständigen Deep-Learning-Studie: verrauschte Teleskopbilder mit einem Convolutional Autoencoder entrauschen und dann Objekte in den bereinigten Bildern erkennen. Ursprünglich habe ich 27,52 dB PSNR, 0,88 SSIM und einen mittleren IoU angegeben, der von 0,51 auf 0,69 steigt. Beim späteren Lesen des Notebooks hielt keine dieser Zahlen stand: Der Entrauscher gab fast schwarze Bilder aus, die IoU-Werte waren zufällig, und die Vergleichswerte waren von Hand eingetippt. Ein zweiter Anlauf mit festem Seed hat den Entrauscher repariert; für den Detektor fehlt der Nachweis weiterhin.",
  keyModules: [
    { name: "Autoencoder zum Entrauschen", desc: "Encoder-Decoder-Netz, mit MSE trainiert. Es gab fast nur Schwarz aus, was bei überwiegend dunklen Bildern wie ein gutes Ergebnis aussieht." },
    { name: "Raster-Detektor", desc: "Kleines CNN, das ein Raster von 16 × 16 Boxen vorhersagt, nur mit Null-Platzhaltern trainiert." }
  ]
};
