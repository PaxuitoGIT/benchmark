package com.benchmark.service;

import com.benchmark.task.ComputationalTask;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
public class TaskService {

    /**
     * Ejecuta una tarea de forma asíncrona usando @Async de Spring
     */
    @Async("taskExecutor")
    public CompletableFuture<Void> executeAsyncTask(int taskId) {
        ComputationalTask.executeTask(taskId);
        return CompletableFuture.completedFuture(null);
    }
}