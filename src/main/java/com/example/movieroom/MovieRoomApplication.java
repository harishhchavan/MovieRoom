package com.example.movieroom;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication // <--- This is the mandatory annotation
public class MovieRoomApplication {

    public static void main(String[] args) {
        // This line bootstraps the entire application
        SpringApplication.run(MovieRoomApplication.class, args);
    }
}