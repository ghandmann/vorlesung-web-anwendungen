---
marp: true
theme: web-anwendungen
paginate: true
footer: "Vorlesung Web Anwendungen, Wintersemester 2026/2027"
---

<!-- _class: lead -->

# Real Time Web
## Web Anwendungen
## Sven Eppler

![width:1100px center](./images/sodge-hochschule.png)

---

<!-- _class: lead -->

# Welcome to the
## Real Time Web

---

# Abgrenzung: Real Time vs. Real Time?

- Wenn im Web über "Real Time" gesprochen wird, ist damit i.d.R. gemeint das innerhalb von wenigen Sekunden ein Client informiert wird
- Implizit steckt die Idee einer zeitnahen "Server to Client" Kommunikation dahinter
- Nicht zu verwechseln mit "Real Time" im Sinne von "Echtzeitprogrammierung"/"Echtzeitanforderungen"
    - Es gibt keine harten Zeitlimits
    - z.B. Bremssysteme, Feuermelder, etc.
- Im Web gibt es keine "harten Echtzeitanforderungen" :smile:

---

# Kernproblem: Server-to-Client Kommunikation

- HTTP als Client-Server und Request-Response Protokoll erlaubt technisch **keine** Server-to-Client Kommunikation
- Die Clients Verbinden sich heute fast immer über einen NAT-Router mit dem Internet
    - Dieser erlaubt keine eingehenden Verbindungen
- Selbst wenn alle Clients erreichbar wären: Woher soll der Server wissen, mit welchem Client er reden muss?
    - IPv4: rund 4,3 Milliarden "andere" IPs
    - IPv6: 2^128 "andere" IPs

---

# Kernproblem: Server-to-Client Kommunikation

- Im Web geht einer Server-to-Client Kommunikation deshalb immer zuerst ein normaler HTTP-Request vorraus
    - Der Client kennt die IP des Servers
    - Nach erfolgreichem Verbindungsaufbau:
        - Kennt der Server den Client
        - Der NAT-Router kennt die Verbindung zwischen Client und Router und erlaubt bidirektionalen Traffic
          (Hinweis: NAT-Router haben typischerweise timeouts für "inaktive" Verbindungen!)

---

# Server-to-Client Kommunikation

- Im Web gibt es zwei etablierte Wege:
    - Server Send Events (SSE)
    - WebSockets
- Technisch ebenfalls möglich:
    - Polling

---

<!-- _class: lead -->

# Server Send Events
## Wenn nur der Server spricht

---

# Server Send Events (SSE)

- Bei Server Send Events (SSE) bleibt die aufgebaute HTTP-Verbindung offen
- Der Server sendet immer wenn er Neuigkeiten hat, diese als Event Stream an den Client
- Der Client reagiert via JavaScript auf ankommenden Events

- [MDN: Server Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

---

# SSE: Server Seite

- Server seitig sind SSE wie eine HTTP-Verbindung die einfach nicht geschlossen wird
    - Immer wenn sich Neuigkeiten ergeben, kann der Server in die bestehende Verbindung eine Nachricht schicken
    - Diese Nachrichten werden als "Event" bezeichnet
    - Events haben sog. [Fields](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events#fields):
        - `event`: Beschreibt den Eventtyp
        - `data`: Enthält den Payload zum Event
        - `id`: Eindeutige ID dieses Events
        - `retry`: Timeout bevor eine neue Verbindung aufgebaut wird
- Ein Event wird mit zwei newlines beendet (`\n\n`)

---

# SSE: Server Seite
Beispiel EventStream für eine TodoAnwendung:

```txt
Content-Type: text/event-stream
Cache-Control: no-cache

event: TodoAdded
data: { "title": "Wäsche Waschen", "id": 12, "timestamp": "..." }

event: TodoDeleted
data: { "id": 12 }

event: TodoAdded
data: { "title": "Lernen", "id": 13, "timestamp": "..." }
```

---

# SSE: Client Seite

- Auf Client Seite muss der Client kontinuierlich auf der offenen HTTP-Verbindung auf neue Daten warten
    - Ankommende Events werden geparsed
    - Sobald ein Event vollständig gelesen wurde, löst der Browser einen `message`-Event aus
    - Jetzt kann der Client die EventDaten auslesen und in JavaScript verarbeiten
---

# SSE: Client Seite

Clientseitiges Verarbeiten von Todo-Events

```javascript
const sse = new EventSource("/events/");
sse.addEventListener("message", (e) => {
    const eventType = e.type;
    const eventData = JSON.parse(e.data);

    if(e.type === "TodoAdded") {
        console.log(`New Todo Added with title ${eventData.title}`);
    }

    if(e.type === "TodoDeleted") {
        console.log(`Todo with id=${eventData.id} was deleted`);
    }
});
```
---

# SSE: Live Beispiel

- Siehe Beispiel unter: `./beispiele/Node.js/Todo-Backend-SSE/`

---

# SSE: Fazit

- Beste Lösung für ein reines "Broadcast" Szenario
    - Bidirektionale Kommunikation nicht möglich
    - Workaround: Client schickt REST-Requests als Reaktion auf ankommende Events
- Technische die einfachste Lösung
- Anfällig für (Reverse)Proxies die den EventStream puffern

---

<!-- _class: lead -->

# WebSockets
## RealTime bidirektionale Kommunikation


---

# WebSockets

- Mittels WebSockets wird es möglich, das Client als auch Server spontan in Echtzeit Nachrichten an den jeweils anderen schicken können
- Dazu wird zunächst eine HTTP-Verbindung aufgebaut über die ein "WebSocket-Handshake" stattfindet
- Danach existiert zwischen Client und Server eine echte bidirektionale Socket-Verbindung auf der sog. "WebSocket Frames" hin und her geschickt werden
    - KEIN HTTP mehr
- Spezifiziert in RFC6455 im Dezember 2011

---

# WebSockets: Handshake

- Der WebSocket Handshake ist ein spezieller HTTP-Request-Response Zyklus der zu einer bidirektionalen Socket Verbindung führt

![center width:1200px](./images/WebSocket-Handshake.png)

---

# WebSockets: HTTP Upgrade Request

- Wird vom Client zum Server geschickt

```http
GET /todo/events HTTP/1.1
Connection: Upgrade
Upgrade: websocket
Host: localhost:3000
Sec-WebSocket-Version: 13
Sec-WebSocket-Key: EchPITmgOD5XsQiAQb1xDw==
Sec-WebSocket-Extensions: permessage-deflate; client_max_window_bits
User-Agent: Mozilla/5.0 (X11; Linux x86_64) OPR/60.0.3255.59
Origin: http://localhost:3000
```

---

# WebSockets: Switching Protocols Response
- Wird vom Server zum Client geschickt

```http
HTTP/1.1 101 Switching Protocols
Server: Apache-Coyote/1.1
Upgrade: websocket
Connection: upgrade
Sec-WebSocket-Accept: VcEH0BKcMSH8rqBZw+KcTGS31hk=
Sec-WebSocket-Extensions: permessage-deflate;client_max_window_bits=15
Date: Sun, 26 May 2019 18:04:36 GMT
```

---

# WebSockets: Handshake Header

- Besondere Header
    - `Sec-WebSocket-Version`: Welche Version des WebSocket Protokols wird benutzt
    - `Sec-WebSocket-Key`: Base64 Encoded Zufallswert des Clients
    - `Sec-WebSocket-Accept`: Antwort auf den Sec-WebSocket-Key:
        - Base64(SHA1(Sec-WebSocket-Key + FixedUUID))
        - FixedUUID = 258EAFA5-E914-47DA-95CA-C5AB0DC85B11
    - `Sec-WebSocket-Extensions`: Welche Extensions der Client/Server unterstützt

---

# WebSockets: Frame Format

- WebSocket Frame Format
    - OPCODE: Text/Binär/Close/Ping/Pong Message
    - Payload Length: Wie viele Bytes kommen im Payload (max 2^15 bit)
    - Masking Bytes: Bytes zur XOR Maskierung des Payloads um Cache-Poisoning-Attacks zu verhindern

![center width:800px](./images/websocket-frame-format.png)
Bildquelle: https://github.com/OpenSuede/Suede/wiki/Websocket-Structure

---

# WebSockets: Live Beispiel

- TodoApp mit WebSockets RealTime support: `./Beispiele/Node.js/Todo-Backend-Websockets/`


---
# RealTime: Technische Limitationen

- Stateless-Konzept von HTTP wird aufgeweicht
    - Dadurch wird LoadBalancing erschwert
    - Problem: TCP/IP-Handover
    - Besser: HTTP/3 mit QUIC (UDP)
- Wechselnde IP-Adressen (z.B. bei Netzwechsel von Mobilgeräten)
- Puffernde HTTP-Proxies
    - Puffern Daten aus Performance-Gründen
    - Verzögern den Empfang von Neuigkeiten


---
<!-- _class: image-only -->
# RealTime Architektur Problem

<div class="col-2">

- Wie kann Client 1 eine Nachricht an Client 5 schicken?
    - In diesem Setup: Gar nicht!
- Die Server können untereinander die Nachrichten nicht weiterleiten.

![right width:500px](./images/RealTime-Architecture.png)

</div>

---

<!-- _class: image-only -->
# RealTime Architektur Problem: "Mesh Lösung"

<div class="col-2">

- „Theoretische“ Lösung
- Anzahl der Verbindungen sprengt schnell die technischen Möglichkeiten
- Anzahl Connections = Anzahl Clients * Anzahl Server
- Routing innerhalb dieser Connections nicht trivial

![right width:500px](./images/RealTime-Architecture-Mesh.draw.io.png)

</div>

---

# RealTime Architektur Problem: Lösung

<div class="col-2">

- Alle Server-Instanzen werden mithilfe eines Publish-Subscribe MessageBroker verbunden
- Dieser leitet Nachrichten von einem Server zu einem anderen weiter
- Gängige PubSub-MessageBroker: Redis, PostgreSQL PubSub, Kafka, RabbitMQ, MQTT

![right width:500px](./images/RealTime-Architecture-Redis.png)

</div>

---

# RealTime auf Smartphones

- Die bisher besprochenen Lösungn setzen alle auf eine langlebige TCP/IP Verbindung
- Problem: Smartphone limitieren die "Wachzeit" von Apps massiv um Akkulaufzeit zu optimieren
    - Eine App die "schläft" kann keine TCP/IP Verbindung managen
    - Die App würde auf ankommende Nachrichten nicht antworten und es käme zu einem Timeout der die Verbindung beendet
- Lösung: Auf Android/iOS gibt es eine zentralisierte Messaging-Infrastruktur vom jeweiligen Herstellen (Firebase Cloud Messaging bzw. Apple Push Notifications Service)

---


# Android: Firebase Cloud Messaging Architecture

![center width:500px](./images/firebase-cloud-messaging-architecture.svg)

---

# RealTime auf Smartphones

- Über diese zentrale Messaging-Infrastruktur unterhält das Smartphone nur eine langlebige Verbindung zum jeweiligen Dienst
- Über diese Verbindung werden alle Push-Notifications für alle Apps auf das Smartphone transportiert
- Der Zentrale Notification-Dienst auf dem Smartphone kann dann die passende App aufwecken und die Notification übergeben
- Die aufgeweckte App kann jetzt die Notification verarbeiten