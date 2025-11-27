self.onmessage = function(e) {
    console.log("got task from thread.js", e.data);
    
    const slowFunction = (timeout = 3000) => {
        let start = performance.now();
        let x = 0;
        let i = 0;
        do {
            i += 1;
            x += (Math.random() - 0.5) * i;
        } while (performance.now() - start < timeout);
        console.log("thread2.js end", x);
        return "Hello from thread2.js!";
    };

    const result = slowFunction(3000);
    
    self.postMessage(result);
};
