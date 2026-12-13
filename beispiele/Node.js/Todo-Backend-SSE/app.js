var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

let todoInMemoryStore = [];

// Offene Antworten aller aktuell verbundenen SSE-Clients
let sseClients = [];

// Alle Todos auslesen
app.get("/v1/todo-items", (req, res) => {
    return res.send(todoInMemoryStore);
});

// Todo speichern
app.post("/v1/todo-items", (req, res) => {
    var newTodoItem = req.body;
    todoInMemoryStore.push(newTodoItem);
    broadcastTodoItemCreated(newTodoItem);
    return res.status(200).send();
});

// Todo löschen
app.delete("/v1/todo-items/:todoId", (req, res) => {
    const id = req.params["todoId"]; // Muss Namen in URL matchen

    todoInMemoryStore = todoInMemoryStore.filter(item => item.id != id);

    broadcastTodoItemDeleted(id);
    
    return res.status(200).send();
});

// SSE-Verbindung: Antwort bleibt offen, Events werden später nachträglich geschrieben
app.get("/live-updates", (req, res) => {
    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive"
    });
    res.flushHeaders();

    sseClients.push(res);
    console.log("new sse client connected.");

    req.on("close", () => {
        sseClients = sseClients.filter(client => client !== res);
        console.log("sse client disconnected.");
    });
});

// Redirect requests to / to /todo.html
app.get("/", (req, res) => {
    return res.location("/todo.html").status(302).send();
});

const server = app.listen(3000);
server.on('listening', () => console.log("Server ready on http://localhost:3000/todo.html"));

function broadcastTodoItemCreated(newTodoItem) {
    broadcast("todo-item-created", JSON.stringify(newTodoItem));
}

function broadcastTodoItemDeleted(deletedTodoItemId) {
    broadcast("todo-item-deleted", deletedTodoItemId);
}

function broadcast(event, data) {
    sseClients.forEach(client => client.write(`event: ${event}\ndata: ${data}\n\n`));
}