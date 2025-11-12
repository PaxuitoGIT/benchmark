# Benchmarking de Estrategias de Programación Multihilo con Spring Boot

## 👥 Miembros del Grupo
Binhao Xu

Diego Pizarro

## 📝 Descripción del Proyecto

Esta aplicación Spring Boot implementa un sistema de benchmarking para comparar el rendimiento de diferentes estrategias de ejecución concurrente en Java. El objetivo es medir el impacto en el tiempo de ejecución y eficiencia al utilizar distintas técnicas de programación multihilo en tareas computacionalmente intensivas.

## 🎯 Objetivo

Analizar y comparar el rendimiento de tres estrategias de ejecución:
1. **Secuencial**: Ejecución en un solo hilo
2. **ExecutorService**: Ejecución concurrente con pool de hilos manual
3. **Spring @Async**: Ejecución asíncrona gestionada por Spring

El sistema calcula métricas clave como speedup (aceleración) y efficiency (eficiencia) para evaluar el rendimiento de cada estrategia.

## 🏗️ Arquitectura de la Solución

### Archivos Principales

- **BenchmarkApplication.java**: Clase principal que arranca la aplicación Spring Boot y habilita ejecución asíncrona con `@EnableAsync`

- **AsyncConfig.java**: Configura el pool de hilos para Spring @Async, definiendo tamaño del pool, cola y prefijo de nombres

- **BenchmarkController.java**: Controlador REST que expone los endpoints para iniciar benchmarks, consultar resultados y listar modos disponibles

- **BenchmarkService.java**: Servicio principal que implementa la lógica de benchmarking, ejecuta las tres estrategias y calcula métricas (speedup, efficiency)

- **TaskService.java**: Servicio que encapsula la ejecución asíncrona de tareas usando `@Async`

- **ComputationalTask.java**: Implementa tareas computacionalmente intensivas (cálculo de primos, hashes SHA-256, multiplicación de matrices)

- **ExecutionMode.java**: Enumeración que define los tres modos de ejecución con sus descripciones

- **BenchmarkResponse.java / ModeResult.java / BenchmarkRequest.java**: Modelos de datos para requests y responses

## 🚀 Cómo Ejecutar

### Requisitos Previos
- Java 17 o superior
- Maven 3.6+

### Pasos

1. **Abrir el proyecto**
2. **Ejecutar BenchmarkApplication.java**
3. **La aplicación estará disponible en**: `http://localhost:8080`

## 📡 Endpoints Disponibles

### 1. Iniciar Benchmark en Postman
```http
POST http://localhost:8080/benchmark/start?tasks=50&threads=8
```

**Parámetros:**
- `tasks`: Número de tareas a ejecutar (por defecto: 50)
- `threads`: Número máximo de hilos (por defecto: 8)

**Respuesta:**
```json
{
  "totalTasks": 50,
  "threadsUsed": 8,
  "results": [
    {
      "mode": "SEQUENTIAL",
      "timeMs": 4321,
      "speedup": 1.0,
      "efficiency": 1.0
    },
    {
      "mode": "EXECUTOR_SERVICE",
      "timeMs": 987,
      "speedup": 4.38,
      "efficiency": 0.55
    },
    {
      "mode": "SPRING_ASYNC",
      "timeMs": 1012,
      "speedup": 4.27,
      "efficiency": 0.53
    }
  ]
}
```

### 2. Obtener Último Resultado
```http
GET http://localhost:8080/benchmark/result
```

### 3. Listar Modos Disponibles
```http
GET http://localhost:8080/benchmark/modes
```

**Respuesta:**
```json
[
  {
    "mode": "SEQUENTIAL",
    "description": "Ejecución secuencial en un solo hilo"
  },
  {
    "mode": "EXECUTOR_SERVICE",
    "description": "Ejecución concurrente con ExecutorService"
  },
  {
    "mode": "SPRING_ASYNC",
    "description": "Ejecución asíncrona con @Async de Spring"
  }
]
```

## 📊 Métricas Calculadas

- **Tiempo de Ejecución (timeMs)**: Tiempo total en milisegundos
- **Speedup**: Aceleración = Tiempo_Secuencial / Tiempo_Modo
- **Efficiency**: Eficiencia = Speedup / Número_Hilos

## 🔧 Lógica de la Solución

### Estrategia 1: Secuencial
Ejecuta todas las tareas una tras otra en el hilo principal. Sirve como baseline para calcular speedup y efficiency.

### Estrategia 2: ExecutorService
Utiliza `Executors.newFixedThreadPool(threads)` para crear un pool de hilos. Las tareas se envían con `submit()` y se espera su finalización con `Future.get()`.

### Estrategia 3: Spring @Async
Usa la anotación `@Async` con un `ThreadPoolTaskExecutor` configurado. Las tareas retornan `CompletableFuture` y se sincronizan con `CompletableFuture.allOf()`.

### Tareas Computacionales
Cada tarea ejecuta:
1. Cálculo de números primos hasta 10,000
2. Generación de hash SHA-256
3. Multiplicación de matrices 50x50

## 🔒 Sincronización
Las tareas son independientes (no comparten recursos), por lo que no requieren sincronización explícita.

## ⚙️ Limitaciones y Capacidad

### Rango de Tareas Soportadas
- **Mínimo**: 1 tarea
- **Máximo recomendado**: 1000 tareas
- **Máximo teórico**: 10,000 tareas

### Consideraciones de Rendimiento
- Con **menos de 50 tareas**: Los resultados pueden ser poco representativos debido al overhead de creación de hilos
- Con **50-200 tareas**: Rango óptimo para observar diferencias significativas entre estrategias
- Con **200-1000 tareas**: Ideal para análisis de escalabilidad
- Con **más de 1000 tareas**: El benchmark puede tardar varios minutos

### Configuración del Pool de Hilos
El sistema está configurado con:
- **Core Pool Size**: Número de procesadores del sistema
- **Max Pool Size**: 2x número de procesadores
- **Queue Capacity**: 10,000 tareas
- **Rejection Policy**: CallerRunsPolicy (ejecuta en hilo llamante si cola llena)

Esto permite manejar grandes volúmenes de tareas sin errores de rechazo.

## 📦 Estructura de Paquetes

```
com.benchmark/
├── config/          - Configuración de Spring
├── controller/      - Endpoints REST
├── service/         - Lógica de negocio
├── model/           - DTOs y enumeraciones
└── task/            - Implementación de tareas
```

## 📚 Tecnologías Utilizadas

- **Spring Boot 3.x**: Framework principal
- **Java 17**: Lenguaje de programación
- **Spring Web**: Para endpoints REST
- **Spring Async**: Para ejecución asíncrona
- **ExecutorService**: Para concurrencia manual
- **Maven**: Gestión de dependencias

## 📈 Resultados Esperados

Con un mayor número de hilos, se espera:
- Reducción del tiempo de ejecución en modos concurrentes
- Speedup proporcional al número de hilos (limitado por ley de Amdahl)
- Efficiency decreciente a medida que aumentan los hilos (overhead de gestión)

## 🎓 Conclusiones

Este benchmark demuestra que:
1. La concurrencia mejora significativamente el rendimiento en tareas CPU-bound
2. ExecutorService y Spring @Async ofrecen rendimientos similares
3. La eficiencia disminuye con más hilos debido al overhead de context-switching
4. Spring @Async simplifica el código pero puede tener ligero overhead adicional

---