/**
 * ==============================================================================
 * GLOBALE KONFIGURATION & KOMPONENTEN - tipptrainer.eu
 * ==============================================================================
 * Diese Datei verwaltet die zentralen Anwendungsvariablen und injiziert 
 * wiederkehrende HTML-Bausteine (Header, Footer) per DOM-Manipulation.
 * Dadurch wird das DRY-Prinzip (Don't Repeat Yourself) über alle Unterseiten 
 * (Index, Impressum, Datenschutz) hinweg gewahrt.
 */

const APP_NAME = "tipptrainer.eu";
const APP_VERSION = "2.0.3";
const APP_YEAR = "2026";

// GitHub-Repository für die manuelle Update-Prüfung auf appinfos.html
// (es findet KEINE automatische Prüfung im Hintergrund statt)
const GITHUB_REPO = "mayerthomas/tipptrainer.eu";

// Kontaktdaten für Impressum & Datenschutz (impressum-datenschutz.html)
const IMPRESSUM = {
    institution: "[Schule / Institution]",
    name: "[Vorname / Nachname]",
    street: "[Straße / Hausnummer]",
    city: "[PLZ / Ort]",
    email: "[E-Mail-Adresse]"
};

/**
 * ------------------------------------------------------------------------------
 * Tipptrainer-Vorlagen (Templates) - Pfad und Dateinamen
 * ------------------------------------------------------------------------------
 */

const templateDirectory = 'templates/';
const templateFiles = [
    'Freier Text - KI.txt',
    'Freier Text - Klimawandel.txt',
    'Freier Text - Nachhaltigkeit.txt',
    'Freier Text - Raumfahrt.txt',
    'Freier Text - Cybermobbing.txt',
    'Freier Text - Datenschutz.txt',
    'Freier Text - Streaming.txt',
    'Freier Text - Ernährung.txt',
    'Freier Text - Tierschutz.txt',
    'Freier Text - Robotik.txt',
    'Freier Text - Demokratie.txt',
    'Freier Text - Smartphones.txt',
    'Freier Text - Gaming.txt',
    'Freier Text - Algorithmen.txt',
    'Freier Text - Mobilität.txt',
    'Freier Text - Influencer.txt',
    'Lektion 01 - a, s, d, f, j, k, l, ö und Leerzeichen.txt',
    'Lektion 02 - e und i.txt',
    'Lektion 03 - r und u.txt',
    'Lektion 04 - g und h.txt',
    'Lektion 05 - c, Komma und Punkt.txt',
    'Lektion 06 - Großschreibung.txt',
    'Lektion 07 - t und n.txt',
    'Lektion 08 - v und m.txt',
    'Lektion 09 - b und z.txt',
    'Lektion 10 - w und o.txt',
    'Lektion 11 - q und p.txt',
    'Lektion 12 - ä und ü.txt',
    'Lektion 13 - y und Mittestrich.txt',
    'Lektion 14 - x und Doppelpunkt.txt',
    'Lektion 15 - ß.txt',
    'Lektion 16 - 3, 4, 9 und 0.txt',
    'Lektion 17 - 5, 6, 7 und 8.txt',
    'Lektion 18 - 1,2 und runde Klammern.txt',
    'Lektion 19 - Prozent, Und-Zeichen und Schrägstrich.txt',
    'Lektion 20 - Ausrufe-, Anführungs- und Fragezeichen.txt',
    'Lektion 21 - Dollar-, Gleichheitszeichen und Strichpunkt.txt',
    'Lektion 22 - Stern, Plus und Raute.txt',
    'Lektion 23 - Weitere Zeichen.txt',
    'Lektion 24 - Wiederholung.txt',
    'Übung - Häufige Wörter und Silben.txt',
    'Übung - Wörter mit geläufigen Vorsilben.txt',
    'Übung - Wörter mit geläufigen Endungen.txt',
    'Übung - Abkürzungen.txt',
    'Übung - Fremdwörter.txt',
    'Übung - Englische Wörter.txt',
];

/**
 * ------------------------------------------------------------------------------
 * HTML BAUSTEINE (COMPONENTS)
 * ------------------------------------------------------------------------------
 */

// Zentrales Header-Markup (Logo, Untertitel, Badges, Navigation) – identisch auf allen Seiten
const headerHTML = `
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 no-print">
        <div class="flex items-center gap-4 md:gap-5">
            <a href="index.html" class="shrink-0 w-32 md:w-42" aria-label="Zur Startseite">
                <img src="logo.svg" alt="tipptrainer.eu" class="w-full">
            </a>
            <div class="flex flex-col gap-1.5 min-w-0">
                <span class="text-sm md:text-base text-slate-600">Tippen lernen · Üben · Abschriften anfertigen</span>
                <div class="flex flex-wrap gap-2">
                    <span class="px-2.5 py-0.5 text-xs font-semibold text-sky-800 bg-sky-100 rounded-full">browserbasiert</span>
                    <span class="px-2.5 py-0.5 text-xs font-semibold text-sky-800 bg-sky-100 rounded-full">datenschutzkonform</span>
                </div>
            </div>
        </div>
        <nav class="flex gap-6 text-sm font-medium text-sky-700" aria-label="Hauptnavigation">
            <a href="appinfos.html" class="transition-colors hover:text-sky-900">Funktionen</a>
            <a href="impressum-datenschutz.html" class="transition-colors hover:text-sky-900">Impressum &amp; Datenschutz</a>
        </nav>
    </header>
`;

// Zentrales Footer-Markup mit dynamischer Einbindung der Versionsvariablen – identisch auf allen Seiten
const footerHTML = `
    <footer class="flex flex-col md:flex-row items-center justify-between gap-2 mt-8 text-center text-sm text-slate-500 no-print">
        <a href="appinfos.html" class="transition-colors hover:text-sky-700">App-Version ${APP_VERSION} &copy; ${APP_YEAR}</a>
        <a href="https://buymeacoffee.com/tmtec" target="_blank" rel="noopener noreferrer" class="text-sky-700 transition-colors hover:text-sky-900">Unterstützen Sie das kostenlose Angebot von tipptrainer.eu</a>
    </footer>

    <div class="hidden mt-2 text-center text-sm text-slate-600 print-only">tipptrainer.eu | Version ${APP_VERSION} &copy; ${APP_YEAR}</div>
`;

/**
 * ------------------------------------------------------------------------------
 * DOM INJEKTION BEIM LADEN DER SEITE
 * ------------------------------------------------------------------------------
 */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Header injizieren, falls der Container existiert
    const headerContainer = document.getElementById('app-header');
    if (headerContainer) {
        headerContainer.innerHTML = headerHTML;
    }

    // 2. Footer injizieren, falls der Container existiert
    const footerContainer = document.getElementById('app-footer');
    if (footerContainer) {
        footerContainer.innerHTML = footerHTML;
    }

    // 3. Impressumsdaten injizieren, falls die Container existieren
    const addressContainer = document.getElementById('impressum-address');
    if (addressContainer) {
        addressContainer.innerHTML = `
            ${IMPRESSUM.institution}<br>
            ${IMPRESSUM.name}<br>
            ${IMPRESSUM.street}<br>
            ${IMPRESSUM.city}
        `;
    }

    const contactContainer = document.getElementById('impressum-contact');
    if (contactContainer) {
        contactContainer.innerHTML = `
            E-Mail: <a href="mailto:${IMPRESSUM.email}" class="text-sky-700 hover:underline">${IMPRESSUM.email}</a>
        `;
    }

    // 4. Manuelle Update-Prüfung (nur auf appinfos.html, nur per Klick)
    const updateButton = document.getElementById('btn-check-update');
    if (updateButton) {
        updateButton.addEventListener('click', checkForUpdatesManually);
    }
});

/**
 * Vergleicht zwei Versionsnummern im Format MAJOR.MINOR.PATCH (z. B. "1.0.2" vs "1.0.3").
 * @returns {boolean} True, wenn remoteVersion neuer als localVersion ist.
 */
function isNewerVersion(localVersion, remoteVersion) {
    const localParts = localVersion.split('.').map(Number);
    const remoteParts = remoteVersion.split('.').map(Number);
    const len = Math.max(localParts.length, remoteParts.length);

    for (let i = 0; i < len; i++) {
        const l = localParts[i] || 0;
        const r = remoteParts[i] || 0;
        if (r > l) return true;
        if (r < l) return false;
    }
    return false;
}

/**
 * Prüft ausschließlich auf ausdrücklichen Klick (Button #btn-check-update auf appinfos.html),
 * ob im GitHub-Repository eine neuere APP_VERSION vorliegt. Es wird nichts gespeichert
 * (kein localStorage/sessionStorage) und es werden keine Cookies oder Referrer gesendet.
 */
function checkForUpdatesManually() {
    const button = document.getElementById('btn-check-update');
    const status = document.getElementById('update-status');
    if (!button || !status) return;

    const showStatus = (html, colorClass) => {
        status.classList.remove('hidden', 'text-slate-600', 'text-green-700', 'text-red-700');
        status.classList.add(colorClass);
        status.innerHTML = html;
    };

    button.disabled = true;
    showStatus('Prüfe auf neue Version …', 'text-slate-600');

    fetch(`https://raw.githubusercontent.com/${GITHUB_REPO}/main/public/config.js`, {
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
    })
        .then(response => {
            if (!response.ok) throw new Error("GitHub-Abfrage fehlgeschlagen");
            return response.text();
        })
        .then(text => {
            const match = text.match(/const\s+APP_VERSION\s*=\s*["']([^"']+)["']/);
            if (!match || !match[1]) throw new Error("Versionsnummer nicht gefunden");
            const latestVersion = match[1].trim();
            if (isNewerVersion(APP_VERSION, latestVersion)) {
                showStatus(`<strong>Update verfügbar:</strong> Version ${latestVersion} (installiert: ${APP_VERSION}). <a href="https://github.com/${GITHUB_REPO}" target="_blank" rel="noopener noreferrer" class="font-semibold underline">Jetzt auf GitHub ansehen &rarr;</a>`, 'text-red-700');
            } else {
                showStatus(`Sie verwenden die aktuelle Version (${APP_VERSION}).`, 'text-green-700');
            }
        })
        .catch(() => {
            showStatus('Die Prüfung ist fehlgeschlagen (z. B. offline oder durch eine Firewall blockiert). Bitte später erneut versuchen.', 'text-red-700');
        })
        .finally(() => {
            button.disabled = false;
        });
}

console.log(`${APP_NAME} gestartet - Version ${APP_VERSION}`);