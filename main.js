var deck;
var selectedCard = null;
var peeked = false;
var replacementSlots = [];
var replacementsLeft = 0;

window.onload = function() {
    buildDeck();
    shuffleDeck();
    startGame();
}

function buildDeck() {
    let values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
    let suits = ["C", "D", "H", "S"];
    deck = [];

    for (let i = 0; i < suits.length; i++) {
        for (let j = 0; j < values.length; j++) {
            deck.push(values[j] + "-" + suits[i]);
        }
    }
    console.log(deck);
}

function shuffleDeck() {
    for (let i = 0; i < deck.length; i++) {
        let j = Math.floor(Math.random() * deck.length);
        let temp = deck[i];
        deck[i] = deck[j];
        deck[j] = temp;
    }
    console.log(deck);
}

function startGame() {
    selectedCard = null;
    peeked = false;
    // Clear all slots
    for (let i = 0; i < 9; i++) {
        let slot = document.getElementById("slot-" + i);
        slot.innerHTML = "";
        slot.classList.remove('occupied');
    }
}

function getCardValue(card) {
    let data = card.split("-");
    let value = data[0];
    if (isNaN(value)) {
        if (value === "A") return 1;
        return 10;
    }
    return parseInt(value);
}

function getValueFromSlot(slotId) {
    const img = document.querySelector(`#${slotId} img`);
    if (!img) return null;
    const src = img.src;
    const card = src.split('/').pop().split('.')[0];
    return getCardValue(card);
}

function hasValidMove() {
    const slots = ['slot-0','slot-1','slot-2','slot-3','slot-4','slot-5','slot-6','slot-7','slot-8'];
    const values = [];

    for (let i = 0; i < slots.length; i++) {
        const value = getValueFromSlot(slots[i]);
        if (value === null) continue;
        values.push(value);
    }

    for (let i = 0; i < values.length; i++) {
        for (let j = i + 1; j < values.length; j++) {
            if (values[i] + values[j] === 11) return true;
        }
    }

    const faceCount = values.filter(v => v === 10).length;
    if (faceCount >= 3) return true;

    return false;
}

function findComplementSlot(value, excludeId) {
    for (let i = 0; i < 9; i++) {
        const id = "slot-" + i;
        if (id === excludeId) continue;

        const v = getValueFromSlot(id);
        if (v !== null && v + value === 11) return id;
    }
    return null;
}

function handleDeckClick() {
    if (selectedCard || deck.length === 0) return;

    selectedCard = deck[deck.length - 1]; // peek only
    document.getElementById("deck-image").src = `./cards/${selectedCard}.png`;
}

function drawFromDeck() {
    if (deck.length === 0) return null;
    return deck.pop();
}
function placeCard(slotId) {
    if (replacementsLeft > 0) {
        handleReplacement(slotId);
        return;
    }

    if (!selectedCard) return;

    const slotValue = getValueFromSlot(slotId);

    if (slotValue === null) {
        placeSelectedCard(slotId);
        return;
    }

    const complementId = findComplementSlot(slotValue, slotId);
    if (!complementId) return;

    replacementSlots = [slotId, complementId];
    replacementsLeft = 2;

    handleReplacement(slotId);

    clearSelection();
}
function handleReplacement(slotId) {
    if (!replacementSlots.includes(slotId)) return;

    const newCard = drawFromDeck();
    if (!newCard) return;

    const slot = document.getElementById(slotId);
    slot.innerHTML = `<img src="./cards/${newCard}.png">`;
    slot.classList.add("occupied");

    //Remove this slot from remaining replacements
    replacementSlots = replacementSlots.filter(id => id !== slotId);
    replacementsLeft--;

    //Update the deck image after popping
    if (deck.length > 0) {
        document.getElementById("deck-image").src = `./cards/${deck[deck.length - 1]}.png`;
        selectedCard = deck[deck.length - 1];
    } else {
        clearSelection();
    }

    if (replacementsLeft === 0) {
        replacementSlots = [];
    }
}


function placeSelectedCard(slotId) {
    const card = drawFromDeck();
    if (!card) return;

    const slot = document.getElementById(slotId);
    slot.innerHTML = `<img src="./cards/${card}.png">`;
    slot.classList.add("occupied");

    clearSelection();
}

function clearSelection() {
    selectedCard = null;
    document.getElementById("deck-image").src = "./cards/BACK.png";
}
