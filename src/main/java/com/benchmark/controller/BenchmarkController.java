package com.benchmark.controller;

import com.benchmark.model.BenchmarkResponse;
import com.benchmark.model.ExecutionMode;
import com.benchmark.service.BenchmarkService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/benchmark")
public class BenchmarkController {

    @Autowired
    private BenchmarkService benchmarkService;

    /**
     * POST /benchmark/start
     * Inicia una prueba de benchmark con parámetros configurables
     */
    @PostMapping("/start")
    public BenchmarkResponse startBenchmark(
            @RequestParam int tasks,
            @RequestParam int threads) {
        return benchmarkService.runBenchmark(tasks, threads);
    }

    /**
     * GET /benchmark/result
     * Devuelve los resultados del último test ejecutado
     */
    @GetMapping("/result")
    public ResponseEntity<BenchmarkResponse> getResult() {
        BenchmarkResponse result = benchmarkService.getLastResult();

        if (result == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(result);
    }

    /**
     * GET /benchmark/modes
     * Lista los modos disponibles y su descripción
     */
    @GetMapping("/modes")
    public ResponseEntity<List<Map<String, String>>> getModes() {
        List<ExecutionMode> modes = benchmarkService.getAvailableModes();

        List<Map<String, String>> modeList = modes.stream()
                .map(mode -> {
                    Map<String, String> modeMap = new HashMap<>();
                    modeMap.put("mode", mode.name());
                    modeMap.put("description", mode.getDescription());
                    return modeMap;
                })
                .toList();

        return ResponseEntity.ok(modeList);
    }
}