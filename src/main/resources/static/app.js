// ========================================
// Variables Globales
// ========================================
let currentResults = null;
let performanceChart = null;

// ========================================
// Inicialización
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    loadLastResult();
});

// ========================================
// Event Listeners
// ========================================
function initializeEventListeners() {
    document.getElementById('startBtn').addEventListener('click', startBenchmark);
    document.getElementById('modesBtn').addEventListener('click', showModes);

    // Validación de inputs
    document.getElementById('tasks').addEventListener('input', validateTasksInput);
    document.getElementById('threads').addEventListener('input', validateThreadsInput);
}

function validateTasksInput(e) {
    const value = parseInt(e.target.value);
    if (value < 1) e.target.value = 1;
    if (value > 10000) e.target.value = 10000;
}

function validateThreadsInput(e) {
    const value = parseInt(e.target.value);
    if (value < 1) e.target.value = 1;
    if (value > 32) e.target.value = 32;
}

// ========================================
// Benchmark Functions
// ========================================
async function startBenchmark() {
    const tasks = parseInt(document.getElementById('tasks').value);
    const threads = parseInt(document.getElementById('threads').value);

    if (!tasks || !threads) {
        showNotification('Por favor ingresa valores válidos', 'error');
        return;
    }

    // Advertencia para muchas tareas
    if (tasks > 500) {
        const proceed = confirm(`Vas a ejecutar ${tasks} tareas. Esto puede tardar varios minutos. ¿Continuar?`);
        if (!proceed) return;
    }

    // Mostrar loading
    showLoading();
    hideResults();

    try {
        const response = await fetch(`/benchmark/start?tasks=${tasks}&threads=${threads}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Error en la petición al servidor');
        }

        const data = await response.json();
        currentResults = data;

        // Ocultar loading y mostrar resultados
        hideLoading();
        displayResults(data);

        showNotification('Benchmark completado exitosamente', 'success');

    } catch (error) {
        console.error('Error:', error);
        hideLoading();
        showNotification('Error al ejecutar el benchmark: ' + error.message, 'error');
    }
}

async function loadLastResult() {
    try {
        const response = await fetch('/benchmark/result');

        if (response.ok) {
            const data = await response.json();
            currentResults = data;
            displayResults(data);
        }
    } catch (error) {
        console.log('No hay resultados previos disponibles');
    }
}

// ========================================
// Display Functions
// ========================================
function displayResults(data) {
    // Mostrar sección de resultados
    document.getElementById('resultsSection').style.display = 'block';

    // Actualizar resumen
    document.getElementById('totalTasks').textContent = data.totalTasks;
    document.getElementById('threadsUsed').textContent = data.threadsUsed;

    // Encontrar el mejor modo (menor tiempo)
    const bestMode = data.results.reduce((prev, current) =>
        (prev.timeMs < current.timeMs) ? prev : current
    );
    document.getElementById('bestMode').textContent = formatModeName(bestMode.mode);

    // Actualizar tabla
    displayResultsTable(data.results);

    // Actualizar gráfico
    displayChart(data.results);

    // Generar análisis
    displayAnalysis(data);

    // Scroll suave a resultados
    document.getElementById('resultsSection').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

function displayResultsTable(results) {
    const tbody = document.getElementById('resultsTableBody');
    tbody.innerHTML = '';

    results.forEach(result => {
        const row = document.createElement('tr');

        const modeClass = getModeClass(result.mode);
        const performancePercent = calculatePerformancePercent(result, results);

        row.innerHTML = `
            <td>
                <span class="mode-badge ${modeClass}">
                    ${formatModeName(result.mode)}
                </span>
            </td>
            <td class="metric-value">${result.timeMs.toLocaleString()} ms</td>
            <td class="metric-value ${getSpeedupClass(result.speedup)}">
                ${result.speedup.toFixed(2)}x
            </td>
            <td class="metric-value ${getEfficiencyClass(result.efficiency)}">
                ${(result.efficiency * 100).toFixed(0)}%
            </td>
            <td>
                <div class="performance-bar">
                    <div class="performance-fill" style="width: ${performancePercent}%"></div>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });
}

function displayChart(results) {
    const ctx = document.getElementById('performanceChart');

    // Destruir gráfico anterior si existe
    if (performanceChart) {
        performanceChart.destroy();
    }

    const labels = results.map(r => formatModeName(r.mode));
    const times = results.map(r => r.timeMs);
    const speedups = results.map(r => r.speedup);

    performanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Tiempo (ms)',
                    data: times,
                    backgroundColor: 'rgba(59, 130, 246, 0.6)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2,
                    yAxisID: 'y'
                },
                {
                    label: 'Speedup',
                    data: speedups,
                    backgroundColor: 'rgba(16, 185, 129, 0.6)',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    borderWidth: 2,
                    type: 'line',
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Comparación de Tiempo de Ejecución y Speedup',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top',
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Tiempo (ms)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Speedup'
                    },
                    grid: {
                        drawOnChartArea: false,
                    }
                }
            }
        }
    });
}

function displayAnalysis(data) {
    const analysisContent = document.getElementById('analysisContent');
    const sequential = data.results.find(r => r.mode === 'SEQUENTIAL');
    const executor = data.results.find(r => r.mode === 'EXECUTOR_SERVICE');
    const async = data.results.find(r => r.mode === 'SPRING_ASYNC');

    const bestConcurrent = executor.timeMs < async.timeMs ? executor : async;
    const improvement = ((sequential.timeMs - bestConcurrent.timeMs) / sequential.timeMs * 100).toFixed(1);

    let analysisHTML = `
        <div class="analysis-item">
            <h4>🎯 Resumen General</h4>
            <p>
                Se ejecutaron <strong>${data.totalTasks} tareas</strong> utilizando 
                <strong>${data.threadsUsed} hilos</strong>. La mejor estrategia concurrente 
                (<strong>${formatModeName(bestConcurrent.mode)}</strong>) fue 
                <strong>${improvement}%</strong> más rápida que la ejecución secuencial.
            </p>
        </div>
        
        <div class="analysis-item">
            <h4>⚡ Análisis de Speedup</h4>
            <p>
                <strong>ExecutorService:</strong> Speedup de ${executor.speedup.toFixed(2)}x<br>
                <strong>Spring @Async:</strong> Speedup de ${async.speedup.toFixed(2)}x<br>
                ${getSpeedupAnalysis(executor, async, data.threadsUsed)}
            </p>
        </div>
        
        <div class="analysis-item">
            <h4>📊 Eficiencia</h4>
            <p>
                La eficiencia mide qué tan bien se utilizan los hilos disponibles. 
                <strong>ExecutorService</strong> alcanzó una eficiencia del 
                <strong>${(executor.efficiency * 100).toFixed(0)}%</strong>, mientras que 
                <strong>Spring @Async</strong> obtuvo <strong>${(async.efficiency * 100).toFixed(0)}%</strong>.
                ${getEfficiencyAnalysis(executor.efficiency, async.efficiency)}
            </p>
        </div>
        
        <div class="analysis-item">
            <h4>💡 Recomendaciones</h4>
            <p>${getRecommendations(data)}</p>
        </div>
    `;

    analysisContent.innerHTML = analysisHTML;
}

// ========================================
// Modes Modal
// ========================================
async function showModes() {
    try {
        const response = await fetch('/benchmark/modes');

        if (!response.ok) {
            throw new Error('Error al obtener modos');
        }

        const modes = await response.json();
        displayModesModal(modes);

    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al cargar los modos: ' + error.message, 'error');
    }
}

function displayModesModal(modes) {
    const modesContent = document.getElementById('modesContent');

    let html = '';
    modes.forEach(mode => {
        const icon = getModeIcon(mode.mode);
        html += `
            <div class="mode-item">
                <h3>${icon} ${formatModeName(mode.mode)}</h3>
                <p>${mode.description}</p>
            </div>
        `;
    });

    modesContent.innerHTML = html;
    document.getElementById('modesModal').style.display = 'flex';
}

function closeModesModal() {
    document.getElementById('modesModal').style.display = 'none';
}

// Cerrar modal al hacer click fuera
window.onclick = function(event) {
    const modal = document.getElementById('modesModal');
    if (event.target === modal) {
        closeModesModal();
    }
}

// ========================================
// Helper Functions
// ========================================
function showLoading() {
    document.getElementById('loadingSpinner').style.display = 'block';
    document.getElementById('startBtn').disabled = true;
}

function hideLoading() {
    document.getElementById('loadingSpinner').style.display = 'none';
    document.getElementById('startBtn').disabled = false;
}

function showResults() {
    document.getElementById('resultsSection').style.display = 'block';
}

function hideResults() {
    document.getElementById('resultsSection').style.display = 'none';
}

function formatModeName(mode) {
    const names = {
        'SEQUENTIAL': 'Secuencial',
        'EXECUTOR_SERVICE': 'ExecutorService',
        'SPRING_ASYNC': 'Spring @Async'
    };
    return names[mode] || mode;
}

function getModeClass(mode) {
    const classes = {
        'SEQUENTIAL': 'mode-sequential',
        'EXECUTOR_SERVICE': 'mode-executor',
        'SPRING_ASYNC': 'mode-async'
    };
    return classes[mode] || '';
}

function getModeIcon(mode) {
    const icons = {
        'SEQUENTIAL': '📝',
        'EXECUTOR_SERVICE': '⚙️',
        'SPRING_ASYNC': '🚀'
    };
    return icons[mode] || '📋';
}

function getSpeedupClass(speedup) {
    if (speedup >= 3) return 'text-success';
    if (speedup >= 2) return 'text-warning';
    return 'text-danger';
}

function getEfficiencyClass(efficiency) {
    if (efficiency >= 0.7) return 'text-success';
    if (efficiency >= 0.4) return 'text-warning';
    return 'text-danger';
}

function calculatePerformancePercent(result, allResults) {
    const maxTime = Math.max(...allResults.map(r => r.timeMs));
    return ((maxTime - result.timeMs) / maxTime * 100);
}

function getSpeedupAnalysis(executor, async, threads) {
    const avgSpeedup = (executor.speedup + async.speedup) / 2;
    const idealSpeedup = threads;

    if (avgSpeedup >= idealSpeedup * 0.7) {
        return 'Excelente aprovechamiento del paralelismo. El speedup está cerca del ideal teórico.';
    } else if (avgSpeedup >= idealSpeedup * 0.4) {
        return 'Buen aprovechamiento del paralelismo, aunque existe margen de mejora.';
    } else {
        return 'El speedup es moderado. Puede haber overhead de sincronización o las tareas no son lo suficientemente independientes.';
    }
}

function getEfficiencyAnalysis(execEfficiency, asyncEfficiency) {
    const avg = (execEfficiency + asyncEfficiency) / 2;

    if (avg >= 0.7) {
        return 'La eficiencia es alta, indicando un buen uso de los recursos de CPU.';
    } else if (avg >= 0.4) {
        return 'La eficiencia es aceptable, pero podría optimizarse reduciendo el overhead o ajustando el número de hilos.';
    } else {
        return 'La eficiencia es baja. Considera reducir el número de hilos o revisar la naturaleza de las tareas.';
    }
}

function getRecommendations(data) {
    const executor = data.results.find(r => r.mode === 'EXECUTOR_SERVICE');
    const async = data.results.find(r => r.mode === 'SPRING_ASYNC');

    let recommendations = [];

    if (executor.timeMs < async.timeMs) {
        recommendations.push('Para este tipo de tareas, <strong>ExecutorService</strong> muestra mejor rendimiento.');
    } else {
        recommendations.push('Para este tipo de tareas, <strong>Spring @Async</strong> muestra mejor rendimiento.');
    }

    if (executor.efficiency < 0.5 && async.efficiency < 0.5) {
        recommendations.push('Considera reducir el número de hilos para mejorar la eficiencia.');
    }

    if (data.totalTasks < 50) {
        recommendations.push('Incrementa el número de tareas para obtener resultados más representativos.');
    }

    recommendations.push('Experimenta con diferentes configuraciones de hilos para encontrar el punto óptimo.');

    return recommendations.join(' ');
}

function showNotification(message, type = 'info') {
    // Implementación simple de notificación
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Añadir animaciones CSS para notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);