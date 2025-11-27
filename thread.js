let subWorker = null;

self.onmessage = function(e) {
    console.log("got task from main", e.data);
    
    if (!subWorker) {
        subWorker = new Worker('./thread2.js');
        
        subWorker.onmessage = function(subE) {
            console.log("got result from thread2.js", subE.data);
            self.postMessage(subE.data);
        };
        
        subWorker.onerror = function(err) {
            console.error("sub-worker error", err.message);
            self.postMessage("error in thread2.js" + err.message);
                if (subWorker) {
                    subWorker.terminate();
                    subWorker = null;
                }
            };
    }
    
    subWorker.postMessage(e.data);
};

self.addEventListener('close', function() {
    if (subWorker) {
        subWorker.terminate();
        subWorker = null;
    }
});
