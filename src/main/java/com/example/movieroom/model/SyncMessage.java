package com.example.movieroom.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SyncMessage {
    private String sender;
    private String command;
    private double timestamp;
    private String content;
    private String type;
}