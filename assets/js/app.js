// Almacenar historial de cada servicio (máximo 10 puntos)
const serviceHistory = {};
const serviceCharts = {};

$(document).ready(function() {
    checkStatus();
    setInterval(checkStatus, 60000); // Check every 60 seconds
});

// Comprueba si un servidor responde a nivel de red usando fetch en modo "no-cors".
// Limitación importante: una respuesta "opaque" no permite distinguir un HTTP 200
// de un 404 o 500 (el navegador oculta el cuerpo y el código de estado); solo indica
// que la petición llegó al servidor sin error de red/DNS/TLS. Se usa únicamente como
// respaldo cuando $.ajax falla por falta de la cabecera CORS en la respuesta.
function probeReachable(url, timeoutMs) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { method: 'GET', mode: 'no-cors', signal: controller.signal })
        .then(() => true)
        .catch(() => false)
        .finally(() => clearTimeout(timeoutId));
}

function checkStatus() {
    const services = [
<<<<<<< Updated upstream
        { name: "Dashboard", url: "https://dashboard.urrahosting.cl/api/v1/health" },
        { name: "Hosting Web", url: "https://dns1.urrahosting.cl/api/v1/health" },
        { name: "KiroCodex", url: "https://chatkiro.urrahosting.cl/api/v1/health"}
=======
        { name: "Sitio Web (urrahosting.cl)", url: "https://www.urrahosting.cl/health" },
        { name: "Panel de Control (Dashboard)", url: "https://dashboard.urrahosting.cl/api/v1/health" },
        { name: "Orquestador (Coolify)", url: "https://coolify.urrahosting.cl/api/v1/health" }
>>>>>>> Stashed changes
    ];

    let results = [];
    let completedRequests = 0;

    // Hacer peticiones GET a cada servicio
    services.forEach((service, index) => {
        const startTime = new Date().getTime();
        
        $.ajax({
            url: service.url,
            type: 'GET',
            timeout: 5000,
            beforeSend: function() {
                // El tiempo de inicio ya fue capturado
            },
            success: function(response) {
                const endTime = new Date().getTime();
                const responseTimeMs = endTime - startTime;
                const timestamp = new Date().toLocaleTimeString('es-ES');
                
                results[index] = {
                    name: service.name,
                    status: 'online',
                    response: JSON.stringify(response),
                    timestamp: timestamp,
                    color: '#3ba55c', // Verde
                    responseTimeMs: responseTimeMs
                };
                
                // Agregar al historial
                addToHistory(service.name, responseTimeMs, timestamp);
                
                completedRequests++;
                if (completedRequests === services.length) {
                    updateUI(results);
                }
            },
            error: function() {
                // $.ajax puede fallar porque la respuesta no incluye la cabecera CORS
                // Access-Control-Allow-Origin, aunque el servidor sí haya respondido.
                // Se reintenta con fetch en modo "no-cors" antes de dar el servicio
                // por caído (ver limitaciones en probeReachable).
                probeReachable(service.url, 5000).then(function(reachable) {
                    const timestamp = new Date().toLocaleTimeString('es-ES');

                    results[index] = reachable ? {
                        name: service.name,
                        status: 'online',
                        response: 'Servidor responde (sin CORS, detalle no disponible)',
                        timestamp: timestamp,
                        color: '#3ba55c', // Verde
                        responseTimeMs: null
                    } : {
                        name: service.name,
                        status: 'offline',
                        response: 'Error en la conexión',
                        timestamp: timestamp,
                        color: '#e74c3c', // Rojo
                        responseTimeMs: null
                    };

                    // Agregar al historial
                    addToHistory(service.name, null, timestamp);

                    completedRequests++;
                    if (completedRequests === services.length) {
                        updateUI(results);
                    }
                });
            }
        });
    });
}

function updateUI(results) {
    // Contar servicios online y offline
    const onlineCount = results.filter(r => r.status === 'online').length;
    const offlineCount = results.filter(r => r.status === 'offline').length;

    // Determinar el estado general del banner
    let bannerClass = '';
    let bannerText = '';

    if (offlineCount === 0) {
        // Todos están OK
        bannerClass = 'service-status-okey';
        bannerText = 'Todos Los Servicios Están Operativos';
    } else if (offlineCount >= 1) {
        // Uno falla - degradado
        bannerClass = 'service-status-degraded';
        bannerText = 'Uno o Más Servicios Están Degradados';
    } else {
        // Todos fallan - malo
        bannerClass = 'service-status-bad';
        bannerText = 'Todos Los Servicios Están Caídos';
    }

    // Actualizar el banner
    const banner = $('#service-status-banner');
    banner.removeClass('service-status-okey service-status-degraded service-status-bad service-status-banner-loading');
    banner.addClass(bannerClass);
    banner.text(bannerText);

    // Actualizar la lista de servicios
    const servicesList = $('#services-list');
    servicesList.empty();

    results.forEach(service => {
        const statusText = service.status === 'online' ? '✓ Online' : '✗ Offline';
        const statusColor = service.color;
        const chartId = `chart-${service.name.toLowerCase().replace(/\s/g, '-')}`;

        const responseTimeText = service.responseTimeMs !== null ? `${service.responseTimeMs} ms` : 'N/A';
        const responseTimeColor = service.responseTimeMs !== null ? (service.responseTimeMs < 500 ? '#3ba55c' : service.responseTimeMs < 1000 ? '#f39c12' : '#e74c3c') : '#999';
        
        const serviceCard = `
            <div class="service-card" style="flex-direction: column; align-items: stretch;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <div style="flex: 1;">
                        <h4 style="margin-bottom: 8px;">${service.name}</h4>
                        <p style="margin-bottom: 5px; font-size: 12px; color: #666;">Respuesta: <span style="color: ${statusColor}; font-weight: bold;">${service.response}</span></p>
                        <p style="margin-bottom: 5px; font-size: 12px; color: #666;">Tiempo de respuesta: <span style="color: ${responseTimeColor}; font-weight: bold;">${responseTimeText}</span></p>
                        <p style="font-size: 11px; color: #999;">Consultado: ${service.timestamp}</p>
                    </div>
                    <div style="text-align: right;">
                        <p style="color: ${statusColor}; font-weight: bold; font-size: 14px;">${statusText}</p>
                    </div>
                </div>
                <div style="margin-top: 15px; height: 120px;">
                    <canvas id="${chartId}"></canvas>
                </div>
            </div>
        `;

        servicesList.append(serviceCard);
        
        // Crear o actualizar el gráfico
        setTimeout(() => {
            createOrUpdateChart(service.name, chartId);
        }, 100);
    });
}

function addToHistory(serviceName, responseTime, timestamp) {
    if (!serviceHistory[serviceName]) {
        serviceHistory[serviceName] = {
            responseTimes: [],
            timestamps: []
        };
    }
    
    serviceHistory[serviceName].responseTimes.push(responseTime);
    serviceHistory[serviceName].timestamps.push(timestamp);
    
    // Mantener solo los últimos 10 registros
    if (serviceHistory[serviceName].responseTimes.length > 10) {
        serviceHistory[serviceName].responseTimes.shift();
        serviceHistory[serviceName].timestamps.shift();
    }
}

function createOrUpdateChart(serviceName, chartId) {
    const ctx = document.getElementById(chartId);
    if (!ctx) return;
    
    const history = serviceHistory[serviceName];
    if (!history || history.responseTimes.length === 0) return;
    
    // Destruir gráfico anterior si existe
    if (serviceCharts[serviceName]) {
        serviceCharts[serviceName].destroy();
    }
    
    // Preparar datos (null para errores se muestra como 0 en el gráfico)
    const chartData = history.responseTimes.map(time => time !== null ? time : 0);
    
    // Crear nuevo gráfico
    serviceCharts[serviceName] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: history.timestamps,
            datasets: [{
                label: 'Tiempo de Respuesta (ms)',
                data: chartData,
                borderColor: '#3ba55c',
                backgroundColor: 'rgba(59, 165, 92, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: history.responseTimes.map(time => {
                    if (time === null) return '#e74c3c'; // Rojo para offline
                    if (time < 500) return '#3ba55c'; // Verde para rápido
                    if (time < 1000) return '#f39c12'; // Naranja para medio
                    return '#e74c3c'; // Rojo para lento
                }),
                pointBorderColor: history.responseTimes.map(time => {
                    if (time === null) return '#e74c3c';
                    if (time < 500) return '#3ba55c';
                    if (time < 1000) return '#f39c12';
                    return '#e74c3c';
                }),
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const originalTime = history.responseTimes[context.dataIndex];
                            if (originalTime === null) {
                                return 'Offline - Sin respuesta';
                            }
                            return `Tiempo: ${originalTime} ms`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' ms';
                        }
                    },
                    title: {
                        display: true,
                        text: 'Tiempo (ms)',
                        font: {
                            size: 10
                        }
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        font: {
                            size: 9
                        }
                    }
                }
            }
        }
    });
}
