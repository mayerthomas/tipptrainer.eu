# ⌨️ tipptrainer.eu

**Tippen Lernen | Üben | Abschriften Anfertigen** – ein datenschutzkonformer, webbasierter 10-Finger-Tipptrainer für den Informatikunterricht an Schulen und das Selbststudium.

🌐 **Live-Anwendung:** [https://tipptrainer.eu](https://tipptrainer.eu)

---

## ✨ Überblick & Philosophie

**tipptrainer.eu** wurde speziell für den Einsatz im Schulunterricht (Übungen sowie benotete Leistungsnachweise / Abschriften) entwickelt. Die Anwendung kombiniert eine ablenkungsfreie, layoutstabile Benutzeroberfläche mit einer präzisen, prüfungskonformen Fehlerauswertung und kompromisslosem Datenschutz.

* 🔒 **100 % Datenschutzkonform (Zero-Server-Data):** Alle Eingaben (Vorname, Nachname, Klasse, getippter Text und Auswertung) werden ausschließlich lokal im flüchtigen Arbeitsspeicher (RAM) des Browsers verarbeitet. Es gibt keine Datenbank, kein Tracking, keine Cookies und keine Datenübertragung an externe Server. Auch eine automatische Update-Prüfung im Hintergrund gibt es nicht – sie lässt sich nur manuell per Button auf `appinfos.html` auslösen.
* ⚖️ **Prüfungskonforme Fehlerauswertung:** Intelligenter Vergleichsalgorithmus auf Basis einer modifizierten Levenshtein-Distanz und Union-Find-Wortgruppierung – exakt abgestimmt auf schulische Bewertungsmaßstäbe.
* 🛡️ **Integrierter Anti-Cheat-Schutz:** Technische Sperre gegen Copy & Paste (`onpaste`), Drag & Drop (`ondrop`), Textmarkierung sowie Manipulationen über die Browser-Konsole.
* 🎯 **Fokus-Modus ohne Layout-Shifts:** Bereits getippter Text wird dezent ausgeblendet, das aktuelle Zeichen farbig hervorgehoben und der Vorlagentext scrollt automatisch und ruckelfrei mit.
* 🖨️ **Toner-sparende Druckansicht:** Optimiertes Schwarz-Weiß-Drucklayout (`@media print`) auf DIN A4 zur direkten Ausgabe als Prüfungsblatt oder PDF-Dokument.

---

## 🚀 Funktionen im Detail

### 1. Flexible Textauswahl & Einstellbare Dauer
* **Integrierte Vorlagen:** 46 direkt wählbare Übungstexte – unterteilt in aufbauende **Lektionen (01–24)**, gezielte **Wortübungen** (Silben, Vorsilben, Endungen, Abkürzungen, Fremdwörter, Englisch) sowie aktuelle **freie Sachtexte** (KI, Klimawandel, Datenschutz, Raumfahrt u. v. m.).
* **Eigener Datei-Upload:** Lehrkräfte oder Schüler können beliebige eigene `.txt`-Dateien (UTF-8 sowie Windows-ANSI / Windows-1252) direkt von ihrem Gerät laden. Die Datei wird dabei ausschließlich lokal im Browser gelesen.
* **Vorschau vor dem Start:** Sowohl bei Vorlagen als auch bei eigenen Dateien zeigt eine kleine Vorschau neben der Auswahl die ersten fünf Zeilen des Textes. Leere oder zu große Dateien werden dort bereits vor dem Start gemeldet.
* **Zeiteinstellung:** Stufenlos einstellbare Abschreibdauer bis zu 20 Minuten (Countdown startet erst mit dem ersten Tastenanschlag).

### 2. Intelligente Auswertungslogik nach Prüfungsstandard
Nach Ablauf der Zeit oder bei Erreichen des Textendes erstellt **tipptrainer.eu** automatisch eine detaillierte Auswertung mit **Gesamtanschlägen**, **Anschlägen pro Minute (APM)**, **Fehleranzahl** und **Fehlerquotient (in %)**:

1. **Reale Anschlagszählung:** Großbuchstaben und Sonderzeichen, die mit der Umschalttaste (`Shift`) getippt werden, zählen regulär als **2 Anschläge**.
2. **Buchstabendreher & Auslassungen:** Durch eine speziell gewichtete Backtracing-Priorisierung (`sub > del > ins > match`) werden Buchstabendreher sauber als punktuelle Ersetzungsfehler erkannt und übersprungene Zeichen präzise mit `^` markiert, ohne Folgezeilen zu verschieben.
3. **Wortfehler-Regel (Union-Find):** Mehrere Tippfehler oder Auslassungen innerhalb desselben Wortes werden automatisch zusammengefasst und zählen zusammen als **maximal 1 Fehler**.
4. **Sonderregel für das letzte Wort:** Tippfehler im allerletzten angefangenen Wort vor Ablauf der Zeit werden **nicht als Fehler gewertet** (visuell mit Überstrich markiert); die Anschlagszählung endet in diesem Fall exakt vor dem ersten Fehler im letzten Wort.

---

## 🗂️ Projektstruktur & Tech-Stack

Das Projekt verzichtet bewusst auf komplexe Frameworks oder serverseitige Abhängigkeiten und setzt auf **natives HTML5**, **Vanilla JavaScript (ES6)** und **Tailwind CSS v4**:

```text
├── public/                          # ⇦ Webroot: nur dieser Ordner wird auf den Webserver hochgeladen
│   ├── index.html                   # Hauptanwendung (SPA: Setup, Testbereich, Auswertung)
│   ├── appinfos.html                # Funktionsübersicht, Programmbeschreibung & manuelle Update-Prüfung
│   ├── impressum-datenschutz.html   # Impressum & Datenschutzerklärung
│   ├── config.js                    # Zentrale Konfiguration (Version, Impressum, Vorlagenliste, Header/Footer)
│   ├── evaluation.js                # Reine Auswertungslogik (QWERTZ-Zählung, Band-DP, Union-Find)
│   ├── app.js                       # UI- & Event-Engine (Timer, Anti-Cheat, Highlighter, DOM)
│   ├── style.css                    # Kompiliertes Stylesheet für den Produktiveinsatz
│   ├── logo.svg                     # Vektor-Logo der Anwendung
│   ├── favicon-*.png                # Favicons
│   ├── templates/                   # 46 integrierte .txt-Übungs- und Prüfungsvorlagen
│   ├── robots.txt
│   └── sitemap.xml                  # Sitemap für Suchmaschinen
├── input.css                        # Tailwind-Eingabe-CSS & Custom-Regeln (inkl. @media print)
├── test.js                          # Unit-Tests für evaluation.js (ausführbar via: node test.js)
├── AGENTS.md / CLAUDE.md            # Projektregeln für KI-Assistenten
├── README.md
└── LICENSE
```
---

## ⚙️ Zentrale Konfiguration (`config.js`)

Alle standort- und projektspezifischen Einstellungen werden zentral in einer einzigen Datei – der **`public/config.js`** – verwaltet. Dadurch müssen die HTML-Dateien bei eigener Bereitstellung oder Updates nicht manuell durchsucht und angepasst werden:

* **Anwendungs-Metadaten & Update-Prüfung:**
  * `APP_NAME`: Name der Anwendung (Standard: `"tipptrainer.eu"`).
  * `APP_VERSION`: Aktuelle Programmversion (wird automatisch im Footer sowie auf dem Ausdruck angezeigt).
  * `APP_YEAR`: Erscheinungs-/Copyright-Jahr im Footer.
  * `GITHUB_REPO`: Repository für die manuelle Update-Prüfung (Standard: `"mayerthomas/tipptrainer.eu"`). Die Prüfung läuft nie automatisch, sondern nur, wenn auf `appinfos.html` der Button „Jetzt auf Updates prüfen“ angeklickt wird. Dann vergleicht die App die lokale `APP_VERSION` mit der `config.js` im Repository und zeigt das Ergebnis direkt unter dem Button an.
* **Impressums- & Kontaktdaten (`IMPRESSUM`):**
  * `institution`: Name der Schule, Behörde oder des Betreibers.
  * `name`: Vor- und Nachname der verantwortlichen Person.
  * `street`: Straße und Hausnummer.
  * `city`: Postleitzahl und Ort.
  * `email`: Kontakt-E-Mail-Adresse (wird in `impressum-datenschutz.html` automatisch verlinkt).
* **Übungsvorlagen (`templateDirectory` & `templateFiles`):**
  * Bestimmt den Ordnerpfad (Standard: `'templates/'`) sowie die Liste und Reihenfolge aller im Auswahlmenü verfügbaren `.txt`-Übungsdateien. Eigene Vorlagen können einfach im Ordner `templates/` abgelegt und hier im Array ergänzt werden.
* **Zentrale Layout-Komponenten (`headerHTML` & `footerHTML`):**
  * Steuert seitenübergreifend das Logo, die Untertitel sowie die Fußzeilen-Navigation nach dem DRY-Prinzip (*Don't Repeat Yourself*).

---

## 💻 Lokale Ausführung & Entwicklung

Da es sich um eine rein statische Webanwendung handelt, wird keine Datenbank und kein Backend benötigt.

1. **Repository klonen:**
   ```bash
   git clone https://github.com/mayerthomas/tipptrainer.eu.git
   cd tipptrainer.eu
   ```
2. **Lokal starten:**
   * Die Datei `public/index.html` kann für den Modus *„Eigene Datei hochladen"* direkt im Browser geöffnet werden.
   * Um auch die integrierten Vorlagen aus dem Ordner `templates/` per `fetch()` zu laden, empfiehlt sich ein lokaler Webserver (da Browser lokale `file://`-Anfragen aus Sicherheitsgründen blockieren), z. B.:
     ```bash
     # Mit Python:
     python -m http.server 8080 --directory public
     # Oder mit Node.js (npx):
     npx serve public
     ```
   * Anschließend im Browser die angezeigte Adresse aufrufen (bei Python: `http://localhost:8080`).
3. **Design anpassen (optional):**
   * Die fertig kompilierte `public/style.css` liegt im Repository – für den Betrieb ist kein Build-Schritt nötig.
   * Wer Tailwind-Klassen im HTML/JS oder Regeln in `input.css` ändert, kompiliert `style.css` mit der eigenständigen [Tailwind-CLI](https://github.com/tailwindlabs/tailwindcss/releases) (v4.3.5, z. B. `tailwindcss-windows-x64.exe`) neu – ganz ohne Node.js/npm:
     ```bash
     tailwindcss-windows-x64.exe -i ./input.css -o ./public/style.css --watch --minify
     ```
4. **Auf eigenem Webspace bereitstellen:**
   * In `public/config.js` die eigenen Impressumsdaten (`IMPRESSUM`) eintragen.
   * Den **Inhalt** des Ordners `public/` (nicht den Ordner selbst und keine anderen Projektdateien) per FTP/SFTP in das Hauptverzeichnis der Domain hochladen.
   * Hinweis für Updates von Versionen vor 2.0.0: Die Dateien lagen bisher direkt im Projekt-Hauptordner. Wer per `git pull` direkt aus dem Repository ausliefert, muss das Webroot des Servers auf `public/` umstellen.

---

## 👤 Autor & Kontakt

**tmtec IT-Dienstleistungen – Thomas Mayer**  
📧 E-Mail: [info@tipptrainer.eu](mailto:info@tipptrainer.eu)  
☕ [Das kostenlose Angebot von tipptrainer.eu unterstützen (Buy Me a Coffee)](https://buymeacoffee.com/tmtec)

