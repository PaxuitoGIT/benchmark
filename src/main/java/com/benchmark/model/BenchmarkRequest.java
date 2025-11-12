package com.benchmark.model;

public class BenchmarkRequest {
    private int tasks = 50;
    private int threads = 8;

    public BenchmarkRequest() {}

    public BenchmarkRequest(int tasks, int threads) {
        this.tasks = tasks;
        this.threads = threads;
    }

    public int getTasks() {
        return tasks;
    }

    public void setTasks(int tasks) {
        this.tasks = tasks;
    }

    public int getThreads() {
        return threads;
    }

    public void setThreads(int threads) {
        this.threads = threads;
    }
}