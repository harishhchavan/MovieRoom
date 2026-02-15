package com.example.movieroom.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SyncMessage {
    private String sender;
    private String command; // "PLAY", "PAUSE", "SEEK"
    private double timestamp; // Time in seconds where video is
    private String content;   // For Chat messages
    private String type; // "SYSTEM" or "USER"
}