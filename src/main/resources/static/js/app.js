let stompClient = null;
const video = document.getElementById('moviePlayer');

function connect() {
    console.log("Attempting to connect...");
    const socket = new SockJS(window.location.origin + '/ws-movie');
    stompClient = Stomp.over(socket);

    stompClient.connect({}, function (frame) {
        console.log('CONNECTED! ✅');

        // --- Naya logic: Join notification bhejiyo ---
        const user = document.getElementById('username').value || "User";
        stompClient.send("/app/chat.send", {}, JSON.stringify({
            sender: user,
            command: "JOIN",
            type: "SYSTEM",
            content: "joined the cinema! 🍿"
        }));
        // -------------------------------------------

        stompClient.subscribe('/topic/public', function (sdkEvent) {
            const msg = JSON.parse(sdkEvent.body);
            onMessageReceived(msg);
        });
    }, function (error) {
        console.error('Connection Error ❌:', error);
    });
}

function sendSync(command) {
    if (stompClient && stompClient.connected) {
        const msg = {
            sender: document.getElementById('username').value || "User",
            command: command,
            timestamp: video.currentTime
        };
        stompClient.send("/app/movie.sync", {}, JSON.stringify(msg));
    }
}

// Attach listeners
video.onplay = () => sendSync("PLAY");
video.onpause = () => sendSync("PAUSE");
video.onseeked = () => sendSync("SEEK");

function onMessageReceived(msg) {
    if (msg.command === "CHAT" || msg.command === "JOIN") {
        const el = document.createElement('div');

        // Agar system message hai toh italic aur grey color (Professional look)
        if(msg.type === "SYSTEM" || msg.command === "JOIN") {
            el.style.color = "#888";
            el.style.fontStyle = "italic";
            el.style.textAlign = "center";
            el.style.fontSize = "0.9em";
            el.innerHTML = `<span>${msg.sender} ${msg.content}</span>`;
        } else {
            el.innerHTML = `<b>${msg.sender}:</b> ${msg.content}`;
        }

        document.getElementById('messages').appendChild(el);
        document.getElementById('messages').scrollTop = document.getElementById('messages').scrollHeight;
    } else {
        if (Math.abs(video.currentTime - msg.timestamp) > 1.0) {
            video.currentTime = msg.timestamp;
        }
        if (msg.command === "PLAY" && video.paused) video.play();
        if (msg.command === "PAUSE" && !video.paused) video.pause();
    }
}

function sendMessage() {
    const input = document.getElementById('chatMessage');
    const user = document.getElementById('username').value || "User";

    if (input.value && stompClient) {
        // Simple text use karo agar emoji map nahi chahiye
        const msg = {
            sender: user,
            content: input.value,
            command: "CHAT",
            type: "USER",
            timestamp: video.currentTime
        };
        stompClient.send("/app/chat.send", {}, JSON.stringify(msg));
        input.value = '';
    }
}

// function skip(seconds) {
//     video.currentTime += seconds;
//     sendSync("SEEK"); // Ye automatically dusre device ko bhi move kar dega
// }

// Listen for 'Enter' key in the chat input
document.getElementById('chatMessage').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

connect();