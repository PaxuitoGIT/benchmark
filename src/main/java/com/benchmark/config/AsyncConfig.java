package com.benchmark.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;
import java.util.concurrent.ThreadPoolExecutor;

@Configuration
public class AsyncConfig {

    @Bean(name = "taskExecutor")
    public Executor taskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();

        // Número de procesadores disponibles
        int processors = Runtime.getRuntime().availableProcessors();

        // Configuración adaptativa
        executor.setCorePoolSize(processors);
        executor.setMaxPoolSize(processors * 2);

        // Cola muy grande para manejar muchas tareas
        executor.setQueueCapacity(10000);

        executor.setThreadNamePrefix("async-");
        executor.setKeepAliveSeconds(60);
        executor.setAllowCoreThreadTimeOut(true);

        // Política CallerRunsPolicy: si la cola está llena,
        // ejecuta la tarea en el hilo que la envió
        executor.setRejectedExecutionHandler(
                new ThreadPoolExecutor.CallerRunsPolicy()
        );

        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(120);

        executor.initialize();

        return executor;
    }
}