# Todo-Backend mit Server-Sent Events (SSE)

## Starten

```shell
$ npm install
$ npm run start
```

Öffnen Sie dann einen Browser auf [http://localhost:3000/todo.html](http://localhost:3000/todo.html).

Um die Multi-User-Synchronisation zu sehen, müssen sie die WebSeite am besten in zwei Browsern gleichzeitig öffnen.

### curl

Mit dem Tool `curl` können Sie sich zum SSE-Server auch via Kommandozeile verbinden. `curl -N` schaltet das Output-Buffern ab, sodass die Events direkt auf der Konsole erscheinen, immer wenn ein Todo-Item hinzugefügt oder gelöscht wird.

```shell
$ curl -N http://localhost:3000/live-updates
```

Das Programm können Sie jederzeit mit `ctrl+c` beenden.

## Server

Serverseitig wird kein zusätzliches Modul eingesetzt: SSE nutzt normales HTTP. Der Server öffnet eine Antwort mit dem Content-Type `text/event-stream` und hält die Verbindung offen. Über `res.write(...)` werden Events im Format `event: <name>\ndata: <nutzdaten>\n\n` nachträglich an alle verbundenen Clients geschrieben.

## Client

Auf Clientseite wird die standard Browser-API für [Server-Sent Events](https://developer.mozilla.org/de/docs/Web/API/Server-sent_events/Using_server-sent_events) (EventSource) verwendet. Benannte Events werden mit `addEventListener("<event-name>", ...)` abonniert. Im Gegensatz zu WebSockets verbindet sich der Browser automatisch neu, falls die Verbindung reißt.