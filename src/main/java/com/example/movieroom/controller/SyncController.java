package com.example.movieroom.controller;

import com.example.movieroom.model.SyncMessage;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class SyncController {

    // When a client sends a message to /app/movie.sync, this method triggers
    @MessageMapping("/movie.sync")
    // The return value is automatically sent to all subscribers of /topic/public
    @SendTo("/topic/public")
    public SyncMessage broadcastSync(@Payload SyncMessage message) {
        // You can add logic here, like logging who sent the command
        System.out.println("Received " + message.getCommand() + " from " + message.getSender());
        return message;
    }

    // This handles the Chat messages using the same logic
    @MessageMapping("/chat.send")
    @SendTo("/topic/public")
    public SyncMessage broadcastChat(@Payload SyncMessage message) {
        return message;
    }
}