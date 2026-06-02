const http = require("http");
const express = require("express");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let onlineUsers = 0;

io.on("connection", (socket) => {
    onlineUsers++;

    io.emit("users-count", onlineUsers);

    console.log("User Connected:", socket.id);

    socket.on("join", (username) => {
        socket.username = username;

        io.emit("message", {
            user: "System",
            text: `${username} joined the chat`,
            time: new Date().toLocaleTimeString(),
        });
    });

    socket.on("user-message", (data) => {
        io.emit("message", {
            user: data.user,
            text: data.text,
            time: new Date().toLocaleTimeString(),
        });
    });

    socket.on("disconnect", () => {
        onlineUsers--;

        io.emit("users-count", onlineUsers);

        if (socket.username) {
            io.emit("message", {
                user: "System",
                text: `${socket.username} left the chat`,
                time: new Date().toLocaleTimeString(),
            });
        }

        console.log("User Disconnected:", socket.id);
    });
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

server.listen(9000, () => {
    console.log("Server started at PORT:9000");
});