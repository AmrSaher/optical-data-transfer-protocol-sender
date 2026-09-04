const CHUNK_SIZE = 10;
const FREQ = 1000;
const META_TIME = 5000;

const TICK = new Audio("./assets/barcode.mp3");

let format = document.querySelector("#format");
let payload = document.querySelector("#payload");
let generate = document.querySelector("#generate");
let stop = document.querySelector("#stop");
let qrCodeElement = document.querySelector("#qr-code");
let noQrCodeM = document.querySelector("#no-qr-code-message");
let qrCode = new QRCode(qrCodeElement, {
    width: 220,
    height: 220,
    correctLevel: QRCode.CorrectLevel.M
});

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
            noQrCodeM.classList.add("hide");
            qrCodeElement.classList.remove("hide");
            generate.classList.add("hide");
            stop.classList.remove("hide");

            let chunks = chunk(payloadValue);

            let metadata = {
                id: crypto.randomUUID(),
                chunks: chunks.length
            };

            qrCode.makeCode(JSON.stringify(metadata));
            playTick();

            await sleep(META_TIME);
            
            let index = 0;
            let interval = setInterval(() => {
                qrCode.makeCode(JSON.stringify(chunks[index]));
                playTick();

                index++;

                if (index == chunks.length) {
                    index = 0;
                }
            }, FREQ);

            stop.addEventListener("click", () => {
                clearInterval(interval);

                noQrCodeM.classList.remove("hide");
                qrCodeElement.classList.add("hide");
                generate.classList.remove("hide");
                stop.classList.add("hide");

                qrCode.clear();
            });

            break;
        default:
            break;
    }
});