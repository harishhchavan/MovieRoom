package com.example.movieroom.controller;

import com.example.movieroom.model.SyncMessage;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class SyncController {

    @MessageMapping("/movie.sync/{roomId}")
    @SendTo("/topic/room/{roomId}")
    public SyncMessage broadcastSync(@DestinationVariable String roomId, @Payload SyncMessage message) {
        return message;
    }

    @MessageMapping("/chat.send/{roomId}")
    @SendTo("/topic/room/{roomId}")
    public SyncMessage broadcastChat(@DestinationVariable String roomId, @Payload SyncMessage message) {
        return message;
    }
}