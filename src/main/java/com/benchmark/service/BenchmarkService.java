package com.benchmark.service;

import com.benchmark.model.BenchmarkResponse;
import com.benchmark.model.ExecutionMode;
import com.benchmark.model.ModeResult;
import com.benchmark.task.ComputationalTask;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

@Service
public class BenchmarkService {

    @Autowired
    private TaskService taskService;

    private BenchmarkResponse lastResult;

    /**
     * Ejecuta el benchmark completo con los tres modos
     */
    public BenchmarkResponse runBenchmark(int tasks, int threads) {
        List<ModeResult> results = new ArrayList<>();

        // Modo 1: Secuencial
        long sequentialTime = runSequential(tasks);
        results.add(new ModeResult(
                ExecutionMode.SEQUENTIAL.name(),
                sequentialTime,
                1.0,
                1.0
        ));

        // Modo 2: ExecutorService
        long executorTime = runWithExecutorService(tasks, threads);
        double executorSpeedup = (double) sequentialTime / executorTime;
        double executorEfficiency = executorSpeedup / threads;
        results.add(new ModeResult(
                ExecutionMode.EXECUTOR_SERVICE.name(),
                executorTime,
                Math.round(executorSpeedup * 100.0) / 100.0,
                Math.round(executorEfficiency * 100.0) / 100.0
        ));

        // Modo 3: Spring @Async
        long asyncTime = runWithSpringAsync(tasks, threads);
        double asyncSpeedup = (double) sequentialTime / asyncTime;
        double asyncEfficiency = asyncSpeedup / threads;
        results.add(new ModeResult(
                ExecutionMode.SPRING_ASYNC.name(),
                asyncTime,
                Math.round(asyncSpeedup * 100.0) / 100.0,
                Math.round(asyncEfficiency * 100.0) / 100.0
        ));

        lastResult = new BenchmarkResponse(tasks, threads, results);
        return lastResult;
    }

    /**
     * Modo 1: Ejecución secuencial
     */
    private long runSequential(int tasks) {
        long startTime = System.nanoTime();

        for (int i = 0; i < tasks; i++) {
            ComputationalTask.executeTask(i);
        }

        long endTime = System.nanoTime();
        return (endTime - startTime) / 1_000_000; // Convertir a milisegundos
    }

    /**
     * Modo 2: Ejecución con ExecutorService
     */
    private long runWithExecutorService(int tasks, int threads) {
        ExecutorService executor = Executors.newFixedThreadPool(threads);
        long startTime = System.nanoTime();

        List<Future<?>> futures = new ArrayList<>();

        for (int i = 0; i < tasks; i++) {
            final int taskId = i;
            Future<?> future = executor.submit(() -> ComputationalTask.executeTask(taskId));
            futures.add(future);
        }

        // Esperar a que todas las tareas terminen
        for (Future<?> future : futures) {
            try {
                future.get();
            } catch (InterruptedException | ExecutionException e) {
                e.printStackTrace();
            }
        }

        executor.shutdown();
        try {
            executor.awaitTermination(1, TimeUnit.HOURS);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        long endTime = System.nanoTime();
        return (endTime - startTime) / 1_000_000;
    }

    /**
     * Modo 3: Ejecución con Spring @Async
     */
    private long runWithSpringAsync(int tasks, int threads) {
        long startTime = System.nanoTime();

        List<CompletableFuture<Void>> futures = new ArrayList<>();

        for (int i = 0; i < tasks; i++) {
            CompletableFuture<Void> future = taskService.executeAsyncTask(i);
            futures.add(future);
        }

        // Esperar a que todas las tareas terminen
        CompletableFuture<Void> allFutures = CompletableFuture.allOf(
                futures.toArray(new CompletableFuture[0])
        );

        try {
            allFutures.get();
        } catch (InterruptedException | ExecutionException e) {
            e.printStackTrace();
        }

        long endTime = System.nanoTime();
        return (endTime - startTime) / 1_000_000;
    }

    /**
     * Obtiene el último resultado
     */
    public BenchmarkResponse getLastResult() {
        return lastResult;
    }

    /**
     * Obtiene la lista de modos disponibles
     */
    public List<ExecutionMode> getAvailableModes() {
        return List.of(ExecutionMode.values());
    }
}