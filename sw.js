const cache = new Map();

const functions = {
    slowFunction: (params) => {
        const { timeout = 3000, data } = params;
        console.log('SW: Running slowFunction with params', params);
        
        let start = performance.now();
        let x = 0;
        let i = 0;
        do {
            i += 1;
            x += (Math.random() - 0.5) * i;
        } while (performance.now() - start < timeout);
        
        return `Hello from slowFunction! (slow calc done, data: ${data}, x: ${x.toFixed(2)})`;
    }
};

function sendResultToClients(result) {
    self.clients.matchAll().then(clients => {
        clients.forEach(client => client.postMessage(result));
    });
}

self.addEventListener('activate', async (evt) => {
    console.log('activate', evt);
    evt.waitUntil(self.clients.claim());
});

self.addEventListener('message', function(event) {
    const data = event.data;
    console.log('SW: Received message', data);
    
    if (data.type === 'GET_CACHE') {
        const cacheKey = JSON.stringify({ function: data.function, params: data.params });
        if (cache.has(cacheKey)) {
            console.log('SW: Cache hit');
            sendResultToClients({
                type: 'RESULT',
                function: data.function,
                result: cache.get(cacheKey),
                cached: true
            });
        } else {
            console.log('SW: Cache miss, running function');
            const result = functions[data.function](data.params);
            cache.set(cacheKey, result);
            sendResultToClients({
                type: 'RESULT',
                function: data.function,
                result: result,
                cached: false
            });
        }
    } else if (data.type === 'RUN_FUNCTION') {
        const cacheKey = JSON.stringify({ function: data.function, params: data.params });
        const result = functions[data.function](data.params);
        
        cache.set(cacheKey, result);
        
        sendResultToClients({
            type: 'RESULT',
            function: data.function,
            result: result,
            cached: false
        });
    }
});
