console.log("worker created");

const sharedWorkerScope = globalThis as unknown as {
    onconnect: (event: MessageEvent) => void;
};

sharedWorkerScope.onconnect = (event) => {
    console.log("connect");

    const port = event.ports[0];
    port.start();

    port.onmessage = (event: MessageEvent<string>) => {
        console.log("received", event.data);
        port.postMessage("pong");
    };
};