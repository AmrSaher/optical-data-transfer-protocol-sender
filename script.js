const CHUNK_SIZE = 10;
const FREQ = 500;
const META_TIME = 5000;

const TICK = new Audio("/assets/barcode.mp3");

let format = document.querySelector("#format");
let payload = document.querySelector("#payload");
let generate = document.querySelector("#generate");
let stop = document.querySelector("#stop");
let barcode = document.querySelector("#barcode");
let noBarcodeM = document.querySelector("#no-barcode-message");

function chunk(payload) {
    let chunks = [];
    let current = "";

    for (let i = 0; i < payload.length; i++) {
        current += payload[i];

        if ((i + 1) % CHUNK_SIZE == 0 || i + 1 == payload.length) {
            chunks.push({
                seq: Math.ceil((i + 1) / CHUNK_SIZE),
                value: current
            });

            current = "";
        }
    }

    return chunks;
}

function playTick() {
    TICK.currentTime = 0; 
    
    TICK.play().catch(error => {
        console.warn("Audio playback prevented by browser policy. User must interact with the page first.", error);
    });
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

generate.addEventListener("click", async () => {
    let formatValue = format.value;
    let payloadValue = payload.value;

    switch (formatValue) {
        case "1":
            noBarcodeM.classList.add("hide");
            barcode.classList.remove("hide");
            generate.classList.add("hide");
            stop.classList.remove("hide");

            let chunks = chunk(payloadValue);

            let metadata = {
                chunks: chunks.length
            };

            JsBarcode("#barcode", "METADATA" + JSON.stringify(metadata));
            playTick();

            await sleep(META_TIME);
            
            let index = 0;
            let interval = setInterval(() => {
                JsBarcode("#barcode", JSON.stringify(chunks[index]));
                playTick();

                index++;

                if (index == chunks.length) {
                    index = 0;
                }
            }, FREQ);

            stop.addEventListener("click", () => {
                clearInterval(interval);

                noBarcodeM.classList.remove("hide");
                barcode.classList.add("hide");
                generate.classList.remove("hide");
                stop.classList.add("hide");

                JsBarcode("#barcode", "");
            });

            break;
        default:
            break;
    }
});