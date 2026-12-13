# AGENTS.md – tipptrainer.eu

Datenschutzkonformer, webbasierter Tipptrainer für den Informatikunterricht an Schulen: exakte, prüfungskonforme Fehlerzählung, Betrugssicherheit, Zero-Server-Data und layoutstabile Oberfläche.

Sprache im Projekt: Deutsch (UI-Texte, Code-Kommentare, Commit-Messages, Doku).

## Befehle

- **Unit-Tests:** `node test.js` (kein Framework; testet `evaluation.js` direkt)
- **Lokaler Server:** `npx serve public` (Webroot ist `public/`; die Favicons werden absolut über `/favicon-…` eingebunden)
- **Tailwind kompilieren** (Tailwind-CLI als eigenständige Programmdatei v4.3.5, liegt außerhalb des Repos in `..\_dev\`; kein npm/`package.json`, da `npm install` auf dem Google-Drive-Laufwerk G: mit `EBADF` scheitert):
  - Einmalig: `../_dev/tailwindcss-windows-x64.exe -i ./input.css -o ./public/style.css --minify`
  - Dauerhaft (so arbeitet der Nutzer): `..\_dev\tailwindcss-windows-x64.exe -i ./input.css -o ./public/style.css --watch --minify`
  - `style.css` nie von Hand editieren, sondern `input.css` bzw. HTML/JS ändern und neu kompilieren. Nach Änderungen an Tailwind-Klassen selbst einmalig kompilieren (ein laufender `--watch` des Nutzers schadet dabei nicht).

## 1. Grundprinzipien & Tech-Stack

- **Stack:** Natives HTML5, Vanilla JavaScript (ES6), Tailwind CSS v4 + Custom CSS (`input.css` → `style.css`). Bewusst keine Frameworks oder Build-Tools (Webpack, Vite) – simples, statisches Hosting.
- **100 % Client-Side (Zero-Server-Data):** Alle Eingaben, Namen und Ergebnisse nur im flüchtigen RAM des Browsers. Keine Datenbank, keine Server-Kommunikation, kein `localStorage` für Schülerdaten, keine externen Tracker/Fonts/CDNs. Beim Schließen des Tabs sind alle Daten weg. **Keine automatischen Verbindungen zu Dritten** – auch keine Update-Prüfung im Hintergrund. Einzige Ausnahme ist die **manuelle** Update-Prüfung per Button `#btn-check-update` auf `appinfos.html` (`checkForUpdatesManually()` in `config.js`): Erst nach Klick lädt `fetch` die `config.js` von `raw.githubusercontent.com` (`cache: 'no-store'`, `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`) und vergleicht die Versionen; das Ergebnis wird nur in `#update-status` angezeigt, nicht gespeichert (kein `sessionStorage`/`localStorage`). Neue Netzwerkzugriffe dürfen nur nach ausdrücklicher Nutzeraktion erfolgen und müssen in `impressum-datenschutz.html` dokumentiert werden.

## 2. Architektur & Dateistruktur

**Trennung Webroot ↔ Entwicklung:** Alles, was auf den Webserver gehört, liegt in `public/` (Deployment: Inhalt von `public/` per FTP ins Hauptverzeichnis der Domain bei Netcup). Im Projekt-Hauptordner liegen nur Entwicklungsdateien (`input.css`, `test.js`, `README.md`, `LICENSE`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`) – diese dürfen nie nach `public/`. Neue Seiten, Skripte, Bilder und Vorlagen gehören nach `public/`.

Webroot `public/`:
- `index.html` – **Single Page Application:** Setup-Formular (`#setup-section`), Testbereich (`#test-section`), Auswertung (`#result-section`), Bestätigungs-Modal (`#confirm-modal`).
- `appinfos.html` – Funktionsübersicht für Benutzer (gleiches Layout wie `impressum-datenschutz.html`) inkl. Abschnitt „Programmversion & Update-Prüfung“ mit Button `#btn-check-update` und Statuszeile `#update-status`.
- `impressum-datenschutz.html` – Impressum & Datenschutz; `#impressum-address` und `#impressum-contact` werden aus `IMPRESSUM` in `config.js` injiziert.
- `config.js` – **Zentrale Konfiguration:** `APP_NAME`, `APP_VERSION`, `APP_YEAR`, Repository für die manuelle Update-Prüfung (`GITHUB_REPO`, `isNewerVersion()`, `checkForUpdatesManually()`), `IMPRESSUM` (im öffentlichen Repo **nur neutrale Platzhalter** wie `[Schule / Institution]`, niemals private Adressdaten), Textvorlagen (`templateDirectory`, `templateFiles`) sowie wiederkehrende HTML-Bausteine (`#app-header` mit Link auf `index.html` und `logo.svg`, `#app-footer`) nach dem DRY-Prinzip.
- `evaluation.js` – **Reine Auswertungs-Engine ohne DOM:** `TWO_STROKE_CHARS`, `calculateTotalStrokes`, Band-DP `calculatePrefixDiff`, `getWordIds`, `evaluate`. Läuft im Browser und unter Node.js (`module.exports`) – keine DOM-Abhängigkeiten einführen.
- `app.js` – **UI- & Event-Engine, gekapselt in einer IIFE:** State, Deadline-Timer, Anti-Cheat, DOM-Manipulation (Highlighter, Container-Scrolling), Rendering der Ergebnisse.
- `templates/*.txt` – Textvorlagen. **Neue Vorlagen müssen zusätzlich in `templateFiles` in `config.js` eingetragen werden.**
- `logo.svg` – Vektor-Logo (`<img src="logo.svg" alt="tipptrainer.eu" class="w-full">`).
- `style.css` – Tailwind-generiert (aus `../input.css`).
- `robots.txt`, `sitemap.xml`, `favicon-*.png`.

Hauptordner (Entwicklung, wird nicht hochgeladen):
- `input.css` – Tailwind-Eingabe + Custom-Regeln für Bildschirm und Druck (`@media print`); `@source "./public/"`.
- `test.js` – Unit-Tests für `public/evaluation.js` (QWERTZ-Zählung, Buchstabendreher, übersprungene Wörter, Wortfehler-Regel, Letztes-Wort-Sonderfälle).
- `README.md` – Projektdoku für GitHub.

## 3. Kern-Features, UX & DOM-Rendering (`app.js`)

- **Upload- & Vorlagen-Validierung:** Prüfung auf Leerheit (`length === 0`) und Maximallänge `MAX_TEXT_LENGTH = 20000` Zeichen (schützt vor Millionen `<span>`-Elementen).
- **Statisches DOM-Rendering (Zero Layout Shifts):** `startAppWithBuffer()` zerlegt den Originaltext einmalig in ein statisches Array von `<span>`s (`charSpans`). `updateLiveHighlighter()` tauscht nur CSS-Klassen (Normalfall O(1)); das DOM wird beim Tippen **nicht** neu aufgebaut.
- **Fokus-Modus & Container-Scrolling:** Getippter Text hellgrau (`text-gray-400`), aktuelles Zeichen `text-red-700 bg-red-200 border-b-2 border-red-500`. `keepCharInView()` scrollt ausschließlich `#original-text-display` per `scrollTo({ top, behavior: 'smooth' })`, nie die ganze Seite.
- **Präziser Deadline-Timer:** Slider `min="30"` bis `1200` Sekunden. `startTimer()` nutzt `endTime = startTime + totalSeconds * 1000` mit Abfrage alle 250 ms statt eines driftenden `timeLeft--`. APM in `finishTest()` basiert auf der exakten Laufzeit `elapsedSeconds`.
- **Modal (`#confirm-modal`):** `role="dialog"`, `aria-modal="true"`, `aria-labelledby="confirm-modal-title"`. `showConfirmModal()` fokussiert den „Nein"-Button (`btnNo.focus()`, verhindert Weitertippen) und unterstützt `Escape`. `finishTest()` ist per `hasFinished` gegen Doppelaufrufe geschützt und schließt ein offenes Modal via `closeConfirmModal()`.
- **Mehrstufige Anti-Cheat-Engine (nicht abschwächen):**
  - `#typing-area`: `onpaste="return false;"`, `ondrop="return false;"`, `spellcheck="false"`, `autocorrect="off"`, `autocapitalize="off"`, `autocomplete="off"`, `data-gramm="false"`.
  - Markierungsschutz `select-none` für die Textvorlage.
  - `beforeinput`: blockiert `insertFromPaste`, `insertFromPasteAsQuotation`, `insertFromDrop`, `insertFromYank`, `insertReplacementText` sowie `e.data.length > 2` per `e.preventDefault()`.
  - `input`: synthetische Events (`!e.isTrusted`) und Textsprünge (`currentInput.length - lastValidInput.length > 2`) werden auf `lastValidInput` zurückgesetzt.
  - Konsolenschutz: IIFE-Kapselung, gesperrter `.value`-Setter via `Object.defineProperty(typingArea, 'value', ...)`. **Interne Updates nur über `setTypingValue()`**; Auswertung ausschließlich auf Basis von `lastValidInput`.
- **Mobiles Layout & Fehleranalyse:** `#test-section` nutzt `h-dvh` (mobile Browserleisten/Bildschirmtastatur). In der Auswertung stehen gewerteter Text (`#evaluated-text`) und Originaltext (`#res-original-text`) nebeneinander.

## 4. Fehlerauswertung (`evaluation.js`)

Modifizierte **Levenshtein-Distanz** (`calculatePrefixDiff()`) + **Union-Find** (Disjoint-Set) zur Wortgruppierung in `evaluate()`.

1. **Anschlagszählung nach deutschem QWERTZ (`calculateTotalStrokes()`):**
   - Großbuchstaben (über `ch !== ch.toLowerCase()`, inkl. `Ä Ö Ü É` …) = **2 Anschläge**; `ß` = 1.
   - `TWO_STROKE_CHARS` (= 2 Anschläge): Shift-/AltGr-Zeichen `! " § $ % & / ( ) = ? ; : _ ' * > ° ² ³ { [ ] } \ @ € ~ | µ`, Tote Tasten `^ ´ ` `` ` ``, kleine Akzentbuchstaben `á é í ó ú à è ì ò ù â ê î ô û`. `+` und `#` = **1 Anschlag**.
2. **Band-DP (`calculatePrefixDiff()`):** Statt voller (n+1)·(m+1)-Matrix ein Band ±K um die Diagonale in einem `Uint16Array` (O(n·K)) – speicherschonend für Schul-PCs/Chromebooks. Substitution, Deletion, Insertion kosten je **1 Punkt**.
3. **Tie-Breaking beim Backtracing (rückwärts, rechts → links): `sub > del > ins > match`.**
   - Buchstabendreher („ist" → „sit") werden als punktuelle Substitutionen markiert, nicht durch `^` zerschnitten.
   - `del > match` hält Übereinstimmungen links verankert; komplett übersprungene Wörter erscheinen rechts als zusammenhängender `^`-Block (z. B. „Das Haus" → „Das").
   - UI: jedes eingefügte/substituierte Zeichen → `.typed-error`; jedes ausgelassene Zeichen (`del`) → genau ein `^`.
4. **Union-Find-Gruppierung (Prüfungsstandard):** `getWordIds()` vergibt Wort-IDs (Trenner: Leerzeichen, Zeilenumbruch, `-`). Mehrere Fehler im selben Wort = **maximal 1 Fehler** (zzgl. reiner Trennzeichenfehler `pureSeparatorErrors`).
5. **Sonderregel letztes angefangenes Wort:** Nur wenn `endedInWord === true` (letztes getipptes Zeichen ist ein Wortzeichen) **und** `!isTextCompleted`: Fehler im letzten Wort zählen **nicht** (Markierung `.typed-error-last-word` / Überstrich), und `correctedTypedText` wird exakt vor dem ersten Fehler in diesem Wort abgeschnitten.

**Bei jeder Änderung an `evaluation.js`:** `node test.js` ausführen und bei Bedarf neue Testfälle ergänzen.

## 5. CSS, Tailwind & Druck

- **Klassen-Reihenfolge:** Display/Positioning → Flex/Grid → Sizing → Spacing (`m*`, `p*`) → Typography → Background → Border/Radius → Effects/Transitions → Modifiers (`hover:`, `focus:`, `peer-checked:`, `file:`) → Custom/Print (`no-print`, `print-only`, `pre-wrap`).
- **Neue Tailwind-Klassen:** Da nicht immer ein Watcher läuft, müssen neu verwendete Utility-Klassen per Neukompilierung (siehe Befehle) in `style.css` landen – sonst wirken sie nicht.
- **`hidden` vs. `inline-flex`:** `.inline-flex` steht in `style.css` nach `.hidden`. Beide dürfen **nie gleichzeitig** im HTML stehen; per JS gegeneinander umschalten (z. B. `#btn-early-finish`).
- **Druck (`@media print`):** Für Schwarz-Weiß optimiert (keine farbigen Hintergründe; `.typed-error` fett + unterstrichen; `.typed-error-last-word` fett + Überstrich). Neue UI-Elemente, die nicht auf den Ausdruck gehören, bekommen `no-print`.

## 6. Releases, neue Seiten & Git

- Öffentliches Repo: `https://github.com/mayerthomas/tipptrainer.eu`, Branch `main`. `.agents/` und `.claude/settings.local.json` sind per `.gitignore` ausgeschlossen. `AGENTS.md` (Projektregeln für KI-Assistenten) und `CLAUDE.md` (importiert nur `@AGENTS.md`) werden mitveröffentlicht.
- **Versionsänderung:**
  1. `APP_VERSION` in `config.js` aktualisieren.
  2. Git-Tag auf `main`: `git tag -a vX.Y.Z -m "Version X.Y.Z"`.
- **Neue HTML-Unterseiten (in `public/`):** eigener `<title>` und eigene `<meta name="description">`, `#app-header` und `#app-footer` einbinden, in `sitemap.xml` ergänzen.
