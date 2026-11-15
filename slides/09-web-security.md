---
marp: true
theme: web-anwendungen
paginate: true
footer: "Vorlesung Web Anwendungen, Wintersemester 2026/2027"
---

<!-- _class: lead -->

# Web Security
## Web Anwendungen
## Sven Eppler

![width:1100px center](./images/sodge-hochschule.png)

---

<!-- _class: lead -->

# Never trust a user!

---

# Input Validation

- Alles was an den Client ausgeliefert wurde, gilt als unsicher
    - Formularfelder, URLs, HTML, JavaScript, Cookies
    - Der Client kann alles ändern (Developer Tools)
    - Die Requests können auch von einem Tool stammen (cURL, BurpSuite)
- Daher **muss** der Server validieren
- Aus UserExperience gründen kann zusätzlich auch der Client validieren

---

# Input Validation

- Was muss validiert werden?
    - Ist der Parameter überhaupt vorhanden?
    - Datentyp?
    - Wertebereich?
    - Plausibilität?
- Wie wird validiert?
    - Im einfachsten Fall mit einfachen if-Statements
    - Besser: Validation-Frameworks
    - https://express-validator.github.io/docs/index.html

---

# Input Validation

- Wann wird validiert?
    - Bei jedem Request! Immer!
    - Noch bevor das erste mal Daten aus dem Request verarbeitet werden
- Wie behandelt man Validierungsfehler?
    - Am einfachsten: HTTP Response 400 Bad Request
    - Besser: Rückmeldung „Was ist falsch?“.
    - Highlighting der passenden Formulare (z.B. error-class)
    - Verwendung ganzer Formular-Frameworks
    - Angular, React, etc. bieten umfangreiche Validierungsoptionen

---

# Input Validation in Express
"Handgemachte" Validierung: 
```javascript
router.post('/entries', (req, res, next) => {
        const {name, text} = req.body;

        if(name === undefined)
                return res.status(400).send("name param missing");

        if(text === undefined)
                return res.status(400).send("text param missing");
        
        if(text.length() < 20)
                return res.status(400).send("text is too short");

        // Process the request now
});
```

---

# Input Validation in Express

- Handgemachte Validierung:
    - Sehr Fehleranfällig
    - Ermüdend da im wesentlichen immer wieder das selbe Programmiert wird
    - Manchmal der einzige Ausweg, wenn das zu validierende Objekt zu kompliziert/besonders ist
    - Verletzt das DRY (Don‘t Repeat Yourself) Theorem

---

# Input Validation in Express

- Besser:
    - Verwenden Sie ein Modul zur Validierung
    - z.B. validator (https://www.npmjs.com/package/validator)
    - Je populärer, desto besser, denn damit sinkt die Wahrscheinlichkeit für Fehler in der Validierung
    - Verwenden des Middleware-Konzeptes um die Validierung vor der Action durchzuführen

---

# Input Validation in Express

Verwendung von `express-validator`

```javascript
const { check, validationResult } = require('express-validator');

router.post(
    '/entries',
    [
        check("name").not().isEmpty(),
        check("text").not().isEmpty(),
    ],
    (req, res, next) => {
        const errors = validationResult(req);
        if(!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
     // Process Request
});
```

---

# Input Validation in Express

- Nutzung des Middleware-Konzeptes
    - Eine Route kann spezifisch viele Middlewares haben
    - Ein Validierer kann so Schritt für Schritt den Request validieren
    - Eine generalisierte Error-Response-Middleware könnte automatisch mit HTTP Status 400 antworten
    - Verhindert ultimativ sogar die komplette Ausführung Ihres Codes, wenn der Request nicht gültig ist!
- Nutzung eines Validierungs Frameworks
    - DRY Konform
    - Übersichtlicher
    - Komplexe Validierung einfach gemacht: z.B. eMail-Adresse

---

<!-- _class: lead -->

# Guess something

---


# Guessable/Predictable IDs

- Verwendung von „erratbaren“ IDs ist ein Sicherheitsproblem
    - Kennt man eine ID, können vorhergegangene und nachfolgende IDs trivial erraten werden
    - Auto-Increment IDs von relationalen DB Systemen
- Besser: Verwendung von nicht-deterministischen IDs mit Zufallscharakter:
    - UUID/GUID
    - NanoId
    - Evtl. Hashing-Verfahren für „stabile IDs“

---

# Beispiel

- Siehe „vulnerable filehoster“ Projekt: 
    - https://github.com/ghandmann/vulnerable-filehoster

---

<!-- _class: lead -->

# Get an injection!

---

# Injection

- Injection-Lücken sind das Nr. 5 Problem im Internet (Top 10:2025 List)
    - https://top10.owasp.org/2025/
- Gefahrenstellen:
    - Überall, wo User-Input mit anderen Strukturierten Daten zusammen geführt wird, die später ausgewertet werden:
        - HTML
        - JavaScript
        - CSS
        - SQL
        - JSON
        - XML

---

# HTML/Script Injection Beispiele

- Siehe „vulnerable filehoster“ Projekt: 
    - https://github.com/ghandmann/vulnerable-filehoster

---

# HTML Injection

- Was passiert?
    - Der vom User eingegeben Input wird unverändert ins HTML eingefügt. Dadurch entsteht ein komplett anderes oder Fehlerhaftes HTML-Dokument.
- Lösung:
    - HTML-Escaping, ersetzen der speziellen HTML-Steuerzeichen durch entsprechende Ersatzzeichen:
        - &lt; = &amp;lt;
        - &gt; = &amp;gt;
        - &quot; = &amp;quot;
        - &amp; = &amp;amp;

---

# HTML Injection

- Input:
    - &lt;h1&gt;Hallo Welt!&lt;/h1&gt;
- Escaped HTML:
    - &amp;lt;h1&amp;gt;Hallo Welt!&amp;lt;/h1&amp;gt;
- Führt in der Anzeige zu:
    - &lt;h1&gt;Hallo Welt!&lt;/h1&gt;
- Das angezeigte HTML ist jetzt aber kein HTML, sondern nur Text in der Webpage, der aussieht wie HTML. Wird daher vom Browser auch NICHT wie HTML interpretiert!

---

# HTML Injection

- Vermeidung von Injections:
    - Input auf Serverseite HTML-Escapen
    - Auf Client-Seite beim dynamischen erzeugen von HTML entweder:
        - Input ebenfalls Escapen
        - Verwendung von sicheren DOM-Properties zum setzen von Inhalt/Text:
            - [HTMLElement.textContent](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)
            - [HTMLElement.innerText](https://developer.mozilla.org/en-US/docs/Web/API/Node/innerText)
    - **NIEMALS**: [HTMLElement.innerHTML](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)!

---

# Script Injection

- Überall wo HTML injected werden kann, könnte auch ein JavaScript injected werden
- Das Script läuft dann im Context des aktuellen Users
- Damit kann die komplette Applikation übernommen werden
    - AJAX-Request, Cookies auslesen, andere JS-Funkionen aufrufen, etc.
- Einfache `<script>`-Tags lassen sich stand heute nicht mehr injecten, dass unterbinden die Browser.
- Aber:
```html
<img src="egal.jpg" onerror="alert('hacked')" />
```

---

# SQL Injections

- Angriff auf den Datenbankserver im Backend
- Einfügen von SQL-Befehlen wo keine vorgesehen waren
- Problem: Identisch zu HTML
    - Text mit bestimmter Bedeutung wird unkontrolliert der Datenbank zum interpretieren übergeben

---

# SQL Injections

Beispiel: Wetterseite
- Eingabefeld für die Stadt
    - Hinterlegtes Query:
    - <blue>SELECT * FROM Weather WHERE city = "$UserInput"</blue>
- Beispieleingabe: <red>Albstadt</red>
    - Erzeugtes Query:
    - <blue>SELECT * FROM Weather WHERE city = </blue><red>"Albstadt"</red>
- Schadhafte Eingabe: <red>" OR 1=1 --</red>
    - Erzeugtes Query:
    - <blue>SELECT * FROM Weather WHERE city = "</blue><red>" OR 1=1 -- "</red>

---

# SQL Injection Beispiele

- Siehe „vulnerable filehoster“ Projekt: 
    - https://github.com/ghandmann/vulnerable-filehoster

---

# SQL Injection verhindern: Prepared Statements

- Was unternimmt man dagegen?
    - Niemals UserInput direkt in SQL integrieren!
    - Verwendung von Prepared Statements und Bind Parameter
- Prepared Statements bieten Platzhalter für Variablen an: "?"
    - <blue>SELECT * FROM Weather WHERE City =</blue> <red>?</red>
- Erst später wird dem Platzhalter ein Wert gegeben
    - `preparedStatement.run("Albstadt");`
- SQL-Query und Nutzer-Daten werden in getrennten Nachrichten an das Datenbanksystem übermittelt. Dadurch ist schon bei der Kommunikation auf semantischer Ebene für die Datenbank klar, welcher Teil als SQL zu betrachten ist und welcher einfach nur Parameter sind.

---

# SQL Injection verhindern: Prepared Statements

Prepared Statements mit Node.js und sqlite3:

```javascript
// Laden und initialisieren von sqlite3
let sqlite3 = require('sqlite3');
let db = new sqlite3.Database('some.db');

// Definiere '?' als Platzhalter
let preparedStatement = db.prepare("SELECT * FROM Weather WHERE City = ?");

// Ersetze den ersten Platzhalter mit dem Wert Albstadt
// und führe das statement aus
preparedStatement.run("Albstadt");

// Fertigstellen des Statement-Objektes (auch auf DB seite)
preparedStatement.finalize();
```

---

# SQL Injections

- Große Gefahr durch tools wie SQLMap
- Angreifer können im schlimmsten Fall die gesamte Datenbank:
    - Auslesen
    - Verändern
    - Löschen
- Häufig sind sogar Shell-Exploits und RemoteCodeExecution möglich, wenn die angegriffene Datenbank entsprechende Fehler/Features hat

---
<!-- _class: lead -->

# Session <br/> Tampering / Hijacking

---

# Sessions Tampering / Hijacking

- Session tampering bedeutet die Session zu verändern
    - z.B. ein anderer User werden, andere Recht erhalten, etc.
    - Gegenmaßnahme: HashedMessageAuthenticationCode (HMAC)
- Session hijacking bedeutet, die Session eines anderen Users zu übernehmen
    - Erfährt ein Angreifer die Session Daten (z.B. im Session-Cookie) kann er die WebAnwendung genau so verwenden, als hätte er sich wie der angegriffene User eingeloggt
    - Hier gibt es technisch keine Gegenmaßnahme, da die Session-Daten beim Client abgelegt werden müssen.
    - Mittels `HttpOnly`-Flag und `Secure`-Flag für Cookies wird aber die Angriffsfläche reduziert

---

# Session Tampering / Hijacking

- Siehe „vulnerable filehoster“ Projekt:
    - https://github.com/ghandmann/vulnerable-filehoster


---

<!-- _class: lead -->

# Timing Attacks

---
# Timing Attacks

- Angriffe die Zeitverhalten ausnutzen
    - Längere Antwort bei korrekter Eingabe
        - z.B. Herausfinden von existierenden Usern, da der Server bei unbekannten Usern schneller Antwortet
    - Abtasten von String-Vergleichen sofern kein „constant time compare“ genutzt wird

---

<!-- _class: lead -->

# Cross Site Request Forgery <br/> (CSRF)

---

# Cross Site Request Forgery

- Idee: Einen User dazu provozieren, einen HTTP-Request an eine WebAnwedung zu schicken, den er so nicht schicken möchte
    - Logout erzwingen, User zu Admins befördern, Einträge löschen
- Mögliche Angriffe:
    - Links hinter einem Beschreibungstext „verstecken“
    - Laden von Seiten als Bild, die kein Bild sind
        - `<img src=“https://accounts.google.de/logout/“ />`
    - Fake-Formulare die auf andere Seiten umleiten
        - `<form method=“POST“ action=“https://some.other.site.de/“>`

---

# Cross Site Request Forgery

- Gegenmaßnahmen:
    - CSRF-Tokens als Hidden-Field
        - Jedes Formular wird mit einem nicht erratbaren "Zufallswert" versehen
        - Beim erzeugen des Formulars wird der CSRF-Token im Backend gespeichert
        - Wird das Formular übermittelt, prüft der Server ob das übermittelte Formular den selben CSRF-Token enthält, der im Backend gespeichert war
    - Bei sicherheitskritischen Requests zusätzlich mit Passwort re-authentifizieren (z.B.     Account deaktiveren, Passwort ändern)
    - Keine „Schreibzugriffe“ via GET Requests (vgl. RESTfull APIs)

---
<!-- _class: lead -->

# Path Traversal

---

# Path Traversal

- Problem: Anhand von User-Input wird serverseitig ein Dateipfad erzeugt. Auf diesen Dateipfad wird dann später lesend/schreibend zugegriffen
- Durch Verwendung von relativen Pfadangaben kann ein Angreifer jetzt aus einem vorgegeben Verzeichnis ausbrechen.
- Beispiel:
    - <blue>/opt/web-app/uploads/</blue><red>some-file.txt</red>
    - <blue>/opt/web-app/uploads/</blue><red>../../../../etc/passwd</red>
     → /etc/passwd
- Werden durch URL-Encoding `%2e%2e%2f` → `../` "verschleiert"
- Diverse Unicode Angriffsvektoren bekannt
---

# Path Traversal

- Gegenmaßnahme: Userdaten dürfen keinen Einfluss auf Pfade haben!
- Objekte die vom user hochgeladen werden, werden unter einem vom Backend definierten Namen abgelegt. Z.B. einer UUID
- Im Backend wird der "original Dateiname" vom User gespeichert
- In der UI sieht der User seinen "vertrauten" Dateinamen
- Auf dem Dateisystem wird nur mit dem Dateinamen vom Backend gearbeitet
- Bonuspunkt: So wird auch verhindert, dass das hochladen zweier Dateien mit dem selben Namen die bestehende Datei überschreibt.

---

<!-- _class: lead -->

# Remote Shell

---

# Remote Shell

- Problem: User-Input wird genutzt um z.B. Shell-Kommandos zu erzeugen. Wird hier der User-Input nicht abgesichert, kann ein Angreifer beliebige Kommandos auf dem Server ausführen.
    - Dateien löschen, Dateien verändern
    - Programme aus dem Internet runterladen und ausführen
- Zusätzlich zum ausführen von Kommandos kann auch eine „Remote Shell“ gestartet werden. Dadurch kann der Angreifer sich auf dem System anmelden und es fernsteuern.
- Generell sollten Shell-Aufrufe in WebAnwendungen vermieden werden!
- Im Zweifel muss der String **sicher** escaped (quoted) werden.
- https://www.npmjs.com/package/shell-quote

---

# Remote Shell

- Siehe „vulnerable filehoster“ Projekt: 
    - https://github.com/ghandmann/vulnerable-filehoster

---

# Moral von der Geschichte

- User Input immer misstrauen!
- Nur nach sorgfältiger Prüfung ans System übergeben
- Besondere Vorsicht bei Shell aufrufen!
    - Remote Code Execution
- Auch Module sind gefährdet:
    - Remote Code Execution via ImageMagick
    - https://imagetragick.com
- OWASP CheatSheets
    - https://cheatsheetseries.owasp.org/index.html