
"use strict";

// =============================================
// DUCKS OR DRINK
// 3D CARD GAME ENGINE
// =============================================

const TOTAL_CARDS = 61;

const SPECIAL_CARDS = [50, 51, 52, 53, 54];

const CARD_BACK = "cards/back.png";

const SHUFFLE_DURATION = 1800;
const FLIGHT_DURATION = 650;
const FLIP_DURATION = 1000;

// Tijd dat een speciale kaart volledig zichtbaar blijft
// voordat het volledige deck automatisch opnieuw schudt.
const SPECIAL_CARD_DISPLAY_DURATION = 1500;


// =============================================
// HTML ELEMENTEN
// =============================================

const deckScene = document.getElementById("deckScene");
const deckStack = document.getElementById("deckStack");

const drawScene = document.getElementById("drawScene");
const drawCard = document.getElementById("drawCard");
const drawCardInner = document.getElementById("drawCardInner");

const currentCardImage =
    document.getElementById("currentCardImage");

const flightLayer = document.getElementById("flightLayer");

const shuffleButton =
    document.getElementById("shuffleButton");

const remainingCards =
    document.getElementById("remainingCards");

const progressFill =
    document.getElementById("progressFill");

const deckLabel =
    document.getElementById("deckLabel");

const deckCount =
    document.getElementById("deckCount");

const instruction =
    document.getElementById("instruction");

const finished =
    document.getElementById("finished");


// =============================================
// SPELSTATUS
// =============================================

let shuffledCards = [];
let stackElements = [];

let currentIndex = 0;

let isShuffling = false;
let isAnimating = false;
let isReady = false;
let isFinished = false;


// =============================================
// CONTROLEREN OF KAART SPECIAAL IS
// =============================================

function isSpecialCard(cardNumber) {

    return SPECIAL_CARDS.includes(cardNumber);

}


// =============================================
// KAARTEN VOORLADEN
// =============================================

function preloadImages() {

    const images = [CARD_BACK];

    for (let i = 0; i < TOTAL_CARDS; i++) {

        const number = String(i).padStart(2, "0");

        images.push(`cards/${number}.png`);

    }

    return Promise.all(

        images.map(src => {

            return new Promise(resolve => {

                const img = new Image();

                img.onload = () => resolve(true);

                img.onerror = () => {

                    console.error(
                        "[DUCKS OR DRINK] Afbeelding niet gevonden:",
                        src
                    );

                    resolve(false);

                };

                img.src = src;

            });

        })

    );

}


// =============================================
// WILLEKEURIGE VOLGORDE
// FISHER-YATES SHUFFLE
// =============================================

function shuffleArray(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [result[i], result[j]] =
            [result[j], result[i]];

    }

    return result;

}


// =============================================
// KAARTENSTAPEL OPBOUWEN
// =============================================

function buildDeck() {

    deckStack.innerHTML = "";

    stackElements = [];

    shuffledCards.forEach((cardNumber, index) => {

        const card = document.createElement("div");

        card.className = "stack-card";

        card.dataset.cardNumber = cardNumber;

        const image = document.createElement("img");

        image.src = CARD_BACK;

        image.alt = "Ducks or Drink kaart";

        card.appendChild(image);

        // Iedere kaart krijgt een eigen diepte.

        const depth = index * 0.35;

        const verticalOffset = index * 0.12;

        card.style.transform =
            `translate3d(0px, ${verticalOffset}px, ${depth}px)`;

        card.style.zIndex = index + 1;

        card.style.setProperty(
            "--depth",
            `${depth}px`
        );

        deckStack.appendChild(card);

        stackElements.push(card);

    });

    updateDeckDisplay();

}


// =============================================
// STAPEL BIJWERKEN
// =============================================

function updateDeckDisplay() {

    const remaining = TOTAL_CARDS - currentIndex;

    remainingCards.textContent = remaining;

    deckCount.textContent =
        `${remaining} CARDS`;

    const percentage =
        (remaining / TOTAL_CARDS) * 100;

    progressFill.style.width =
        `${percentage}%`;

    if (remaining === 1) {

        deckLabel.textContent = "LAST CARD";

    } else {

        deckLabel.textContent = "READY TO PLAY";

    }

}


// =============================================
// 3D SCHUDANIMATIE
// =============================================

function animateShuffle() {

    return new Promise(resolve => {

        const cards = [...stackElements];

        cards.forEach(card => {

            const random = (min, max) => {

                return Math.random() * (max - min) + min;

            };

            // Iedere kaart krijgt eigen beweging.

            const spreadX = random(-230, 230);
            const spreadY = random(-160, 160);

            const spreadX2 = random(-180, 180);
            const spreadY2 = random(-220, 220);

            const spreadX3 = random(-250, 250);
            const spreadY3 = random(-130, 130);

            const rotation = random(-65, 65);
            const rotation2 = random(-100, 100);
            const rotation3 = random(-55, 55);

            card.style.setProperty(
                "--spread-x",
                `${spreadX}px`
            );

            card.style.setProperty(
                "--spread-y",
                `${spreadY}px`
            );

            card.style.setProperty(
                "--spread-x2",
                `${spreadX2}px`
            );

            card.style.setProperty(
                "--spread-y2",
                `${spreadY2}px`
            );

            card.style.setProperty(
                "--spread-x3",
                `${spreadX3}px`
            );

            card.style.setProperty(
                "--spread-y3",
                `${spreadY3}px`
            );

            card.style.setProperty(
                "--rotation",
                `${rotation}deg`
            );

            card.style.setProperty(
                "--rotation2",
                `${rotation2}deg`
            );

            card.style.setProperty(
                "--rotation3",
                `${rotation3}deg`
            );

            // Kleine variatie in starttijd.

            card.style.animationDelay =
                `${random(0, 0.12)}s`;

            card.classList.add("shuffle-card");

        });

        setTimeout(() => {

            cards.forEach(card => {

                card.classList.remove("shuffle-card");

                card.style.animationDelay = "";

                card.style.transform =
                    `translate3d(0px, 0px, 0px)`;

            });

            // Stapel opnieuw netjes opbouwen.

            buildDeck();

            resolve();

        }, SHUFFLE_DURATION + 150);

    });

}


// =============================================
// NIEUWE RONDE / AUTOMATISCHE HERSCHUDDING
// =============================================

async function shuffleDeck() {

    if (isShuffling || isAnimating) return;

    isShuffling = true;

    isReady = false;

    isFinished = false;

    currentIndex = 0;

    shuffleButton.disabled = true;

    // Einde verbergen.

    finished.classList.add("hidden");

    // Oude kaart verbergen.

    drawScene.classList.add("hidden");

    drawCard.classList.remove("interactive");

    drawCardInner.classList.remove("flipped");

    // STAPEL OPNIEUW TONEN.

    deckScene.classList.remove("hidden");

    deckScene.classList.remove("deck-hidden");

    // Oude animaties verwijderen.

    flightLayer.innerHTML = "";

    // Alle 61 kaarten opnieuw opbouwen.

    const cards = [];

    for (let i = 0; i < TOTAL_CARDS; i++) {

        cards.push(i);

    }

    // Volledig willekeurig schudden.

    shuffledCards = shuffleArray(cards);

    // Nieuwe stapel maken.

    buildDeck();

    updateDeckDisplay();

    instruction.textContent =
        "SHUFFLING THE DECK...";

    deckLabel.textContent =
        "SHUFFLING...";

    // Schudanimatie uitvoeren.

    await animateShuffle();

    // Schudden voltooid.

    isShuffling = false;

    isReady = true;

    shuffleButton.disabled = false;

    deckLabel.textContent =
        "CLICK TO DRAW";

    instruction.textContent =
        "CLICK THE DECK TO DRAW YOUR FIRST CARD";

}


// =============================================
// SPECIALE KAART AFHANDELEN
// =============================================

async function handleSpecialCard(cardNumber) {

    console.log(
        `[DUCKS OR DRINK] Speciale kaart ${cardNumber} getrokken.`
    );

    // Kaart blijft volledig zichtbaar.

    instruction.textContent =
        "SPECIAL CARD! NEW SHUFFLE INCOMING...";

    deckLabel.textContent =
        "SPECIAL CARD";

    // Wachten zodat de speler de kaart kan bekijken.

    await new Promise(resolve => {

        setTimeout(
            resolve,
            SPECIAL_CARD_DISPLAY_DURATION
        );

    });

    // Automatisch het volledige deck opnieuw schudden.

    console.log(
        "[DUCKS OR DRINK] Automatische volledige herschudding gestart."
    );

    await shuffleDeck();

}


// =============================================
// 3D KAART UIT DE STAPEL TREKKEN
// =============================================

async function drawNextCard() {

    if (!isReady) return;

    if (isShuffling || isAnimating || isFinished) return;

    if (currentIndex >= TOTAL_CARDS) {

        finishGame();

        return;

    }

    isAnimating = true;

    drawCard.classList.remove("interactive");

    // Bepaal de volgende kaart.

    const cardNumber = shuffledCards[currentIndex];

    const filename =
        String(cardNumber).padStart(2, "0");

    const imagePath =
        `cards/${filename}.png`;

    // Bovenste kaart uit de stapel halen.

    const topCard = stackElements.pop();


    // =========================================
    // EERSTE KAART UIT DE STAPEL TREKKEN
    // =========================================

    if (currentIndex === 0 && topCard) {

        const rect = topCard.getBoundingClientRect();

        // Tijdelijke vliegende kaart maken.

        const flyingCard =
            document.createElement("div");

        flyingCard.className = "flight-card";

        const backImage = document.createElement("img");

        backImage.src = CARD_BACK;

        flyingCard.appendChild(backImage);

        flyingCard.style.left = `${rect.left}px`;

        flyingCard.style.top = `${rect.top}px`;

        flyingCard.style.width = `${rect.width}px`;

        flyingCard.style.height = `${rect.height}px`;

        flightLayer.appendChild(flyingCard);

        topCard.remove();

        // Grote kaart zichtbaar maken.

        drawScene.classList.remove("hidden");

        const targetRect =
            drawCard.getBoundingClientRect();

        // 3D-vlieganimatie.

        await flyingCard.animate(

            [

                {
                    left: `${rect.left}px`,
                    top: `${rect.top}px`,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`,
                    transform:
                        "translate3d(0,0,0) rotateZ(0deg) rotateY(0deg)"
                },

                {
                    left: `${targetRect.left}px`,
                    top: `${targetRect.top}px`,
                    width: `${targetRect.width}px`,
                    height: `${targetRect.height}px`,
                    transform:
                        "translate3d(0,-35px,100px) rotateZ(12deg) rotateY(25deg)"
                },

                {
                    left: `${targetRect.left}px`,
                    top: `${targetRect.top}px`,
                    width: `${targetRect.width}px`,
                    height: `${targetRect.height}px`,
                    transform:
                        "translate3d(0,0,0) rotateZ(0deg) rotateY(0deg)"
                }

            ],

            {

                duration: FLIGHT_DURATION,

                easing: "cubic-bezier(.2,.8,.2,1)",

                fill: "forwards"

            }

        ).finished;

        flyingCard.remove();


        // VOLLEDIGE STAPEL VERBERGEN.

        deckScene.classList.add("hidden");

    } else {

        // Bij alle volgende kaarten blijft
        // de volledige stapel verborgen.

        deckScene.classList.add("hidden");

        drawScene.classList.remove("hidden");

        // Volgende kaart uit de interne stapel halen.

        if (topCard) {

            topCard.remove();

        }

    }


    // =========================================
    // KAARTAFBEELDING INSTELLEN
    // =========================================

    currentCardImage.src = imagePath;

    currentCardImage.alt =
        `Ducks or Drink kaart ${filename}`;

    // Wachten tot de afbeelding geladen is.

    try {

        await currentCardImage.decode();

    } catch (error) {

        console.error(
            "[DUCKS OR DRINK] Kaart kon niet geladen worden:",
            imagePath
        );

    }


    // =========================================
    // VOORTGANG BIJWERKEN
    // =========================================

    currentIndex++;

    updateDeckDisplay();


    // =========================================
    // 3D KAART OMDRAAIEN
    // =========================================

    drawCardInner.classList.remove("flipped");

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            drawCardInner.classList.add("flipped");

        });

    });


    // =========================================
    // INSTRUCTIE BIJWERKEN
    // =========================================

    const specialCard = isSpecialCard(cardNumber);

    if (specialCard) {

        instruction.textContent =
            "SPECIAL CARD!";

    } else {

        instruction.textContent =
            currentIndex < TOTAL_CARDS
                ? "CLICK THE CARD FOR THE NEXT CHALLENGE"
                : "FINAL CARD!";

    }


    // Wachten tot de omdraaiing voltooid is.

    await new Promise(resolve => {

        setTimeout(resolve, FLIP_DURATION);

    });


    // =========================================
    // SPECIALE KAART
    // =========================================

    if (specialCard) {

        // De kaart blijft volledig zichtbaar.
        // De speler kan ze niet wegklikken.

        drawCard.classList.remove("interactive");

        // Animatie als bezig markeren zodat
        // extra klikken niets kunnen starten.

        await handleSpecialCard(cardNumber);

        isAnimating = false;

        return;

    }


    // =========================================
    // NORMALE KAART
    // =========================================

    // Kaart opnieuw aanklikbaar maken.

    drawCard.classList.add("interactive");

    isAnimating = false;

}


// =============================================
// EINDE SPEL
// =============================================

function finishGame() {

    if (isFinished) return;

    isFinished = true;

    isReady = false;

    isAnimating = false;

    // Kaart verbergen.

    drawScene.classList.add("hidden");

    // Stapel verborgen houden.

    deckScene.classList.add("hidden");

    // Eindscherm tonen.

    finished.classList.remove("hidden");

    remainingCards.textContent = "0";

    progressFill.style.width = "0%";

    instruction.textContent =
        "ROUND COMPLETED";

}


// =============================================
// EVENT LISTENERS
// =============================================

// Schudknop.

shuffleButton.addEventListener(
    "click",
    shuffleDeck
);


// Klik op de bovenste kaart van het deck.

deckStack.addEventListener(
    "click",
    drawNextCard
);


// Klik op de grote getrokken kaart.

drawCard.addEventListener(
    "click",
    drawNextCard
);


// =============================================
// START
// =============================================

async function initializeGame() {

    shuffleButton.disabled = true;

    instruction.textContent =
        "LOADING CARDS...";

    const results = await preloadImages();

    const failedImages = results.filter(
        result => result === false
    ).length;

    if (failedImages > 0) {

        instruction.textContent =
            `${failedImages} IMAGE(S) COULD NOT LOAD`;

        console.error(
            "[DUCKS OR DRINK] Controleer de afbeeldingen in cards/"
        );

    } else {

        instruction.textContent =
            "PRESS SHUFFLE TO BEGIN";

    }

    // Initiële kaartnummers.

    shuffledCards = [];

    for (let i = 0; i < TOTAL_CARDS; i++) {

        shuffledCards.push(i);

    }

    // Stapel opbouwen.

    buildDeck();

    // Initiële spelstatus.

    currentIndex = 0;

    isReady = false;

    isShuffling = false;

    isAnimating = false;

    isFinished = false;

    // Stapel zichtbaar houden bij opstarten.

    deckScene.classList.remove("hidden");

    deckScene.classList.remove("deck-hidden");

    drawScene.classList.add("hidden");

    finished.classList.add("hidden");

    shuffleButton.disabled = false;

}

initializeGame();
