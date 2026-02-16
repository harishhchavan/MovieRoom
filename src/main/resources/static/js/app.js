let stompClient = null;
const video = document.getElementById('moviePlayer');

const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('room') || "PUBLIC";
const username = urlParams.get('user') || "Anonymous";
const movieUrlFromUrl = urlParams.get('movie');

const loader = document.getElementById('loadingOverlay');

video.onwaiting = () => loader.style.display = 'flex';
video.onplaying = () => loader.style.display = 'none';

if (movieUrlFromUrl) {
    video.src = decodeURIComponent(movieUrlFromUrl);
}

function connect() {
    const socket = new SockJS(window.location.origin + '/ws-movie');
    stompClient = Stomp.over(socket);
    stompClient.debug = null;

    stompClient.connect({}, function (frame) {
        stompClient.send("/app/chat.send/" + roomId, {}, JSON.stringify({
            sender: username, command: "JOIN", type: "SYSTEM", content: "joined the cinema! 🍿"
        }));

        stompClient.subscribe('/topic/room/' + roomId, function (sdkEvent) {
            onMessageReceived(JSON.parse(sdkEvent.body));
        });

        if (movieUrlFromUrl) {
            setTimeout(() => {
                stompClient.send("/app/movie.sync/" + roomId, {}, JSON.stringify({
                    sender: username, command: "SET_MOVIE", content: movieUrlFromUrl
                }));
            }, 1000);
        }
    });
}

function onMessageReceived(msg) {
    if (msg.command === "CHAT" || msg.command === "JOIN") {
        renderChatMessage(msg);
        if (msg.command === "JOIN" && movieUrlFromUrl && msg.sender !== username) {
            stompClient.send("/app/movie.sync/" + roomId, {}, JSON.stringify({
                sender: username, command: "SET_MOVIE", content: movieUrlFromUrl, timestamp: video.currentTime
            }));
        }
    } else if (msg.command === "SET_MOVIE") {
        const decodedLink = decodeURIComponent(msg.content);
        if (video.src !== decodedLink) {
            video.src = decodedLink;
            video.currentTime = msg.timestamp;
        }
    } else {
        if (msg.sender !== username) {
            syncVideoAction(msg);
        }
    }
}

function syncVideoAction(msg) {
    if (Math.abs(video.currentTime - msg.timestamp) > 1.2) {
        video.currentTime = msg.timestamp;
    }
    if (msg.command === "PLAY" && video.paused) video.play();
    if (msg.command === "PAUSE" && !video.paused) video.pause();
    if (msg.command === "SEEK") video.currentTime = msg.timestamp;
}

function renderChatMessage(msg) {
    const el = document.createElement('div');
    if(msg.type === "SYSTEM" || msg.command === "JOIN") {
        el.style.color = "#888"; el.style.textAlign = "center"; el.style.fontSize = "0.85rem";
        el.innerHTML = `<span>${msg.sender} ${msg.content}</span>`;
    } else {
        el.innerHTML = `<b>${msg.sender}:</b> ${msg.content}`;
    }
    const msgBox = document.getElementById('messages');
    msgBox.appendChild(el);
    msgBox.scrollTop = msgBox.scrollHeight;
}

function sendSync(command) {
    if (stompClient && stompClient.connected) {
        stompClient.send("/app/movie.sync/" + roomId, {}, JSON.stringify({
            sender: username, command: command, timestamp: video.currentTime
        }));
    }
}

function sendMessage() {
    const input = document.getElementById('chatMessage');
    if (input.value && stompClient) {
        stompClient.send("/app/chat.send/" + roomId, {}, JSON.stringify({
            sender: username, content: input.value, command: "CHAT", type: "USER"
        }));
        input.value = '';
    }
}

function skip(seconds) {
    video.currentTime += seconds;
    sendSync("SEEK");
}

video.onplay = () => sendSync("PLAY");
video.onpause = () => sendSync("PAUSE");
video.onseeked = () => sendSync("SEEK");

document.getElementById('chatMessage').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

connect();