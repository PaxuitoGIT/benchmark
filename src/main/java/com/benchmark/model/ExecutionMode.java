package com.benchmark.model;

public enum ExecutionMode {
    SEQUENTIAL("Ejecución secuencial en un solo hilo"),
    EXECUTOR_SERVICE("Ejecución concurrente con ExecutorService"),
    SPRING_ASYNC("Ejecución asíncrona con @Async de Spring");

    private final String description;

    ExecutionMode(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}