// script.js
// Dungeon Loot Splitter

// Initializes Variables
let loot = [];
const STORAGE_KEY = "lootSplitterState";

const partySize = document.getElementById("partySize");
const lootName = document.getElementById("lootName");
const lootValue = document.getElementById("lootValue");
const lootQuantity = document.getElementById("lootQuantity");
const addLootButton = document.getElementById("addLoot");
const lootRows = document.getElementById("lootRows");
const noLootMessage = document.getElementById("noLootMessage");
const messageAdd = document.getElementById("messageAdd");
const totalLoot = document.getElementById("totalLoot");
const splitLootButton = document.getElementById("splitLoot");
const resetAllButton = document.getElementById("resetAll");
const totalLootSplit = document.getElementById("totalLootSplit");
const lootPerMember = document.getElementById("lootPerMember");
const messageSplit = document.getElementById("messageSplit");


addLootButton.addEventListener("click", addLoot);

splitLootButton.addEventListener("click", function() {
    updateUI();
});

resetAllButton.addEventListener("click", resetAll);

partySize.addEventListener("change", function() {
    // Saves the state when the partySize changes if its a valid partySize
    let size = Number(partySize.value);

    if (!isNaN(size) && size >= 1) {
        saveState();
        updateUI();
    }
});

function addLoot() {
    // Description: Adds loot to the loot array
    // Input: None
    // Output: Adds loot to the loot array

    // Initializes the name and value of the loot
    let name = lootName.value.trim();
    let value = Number(lootValue.value);
    let rarity = rarityGenerate();
    let quantity = Number(lootQuantity.value);
    
    // Input validation
    if (name === "") {
        messageAdd.innerHTML = "Please enter a valid name.";
    }
    else if (isNaN(value) || value <= 0) {
        messageAdd.innerHTML = "Please enter a valid number.";
    }
    else if (isNaN(quantity) || quantity < 1) {
        messageAdd.innerHTML = "Please enter a valid quantity.";
    }
    // If valid input, adds the loot to the loot array
    else { 
        // Finds the index of the piece of loot if it exists
        let index = loot.findIndex(item => item.name === name);

        // Creates a new piece of loot if it doesnt exist or adds 1 to the quantity if it does
        if (index === -1) {

            // Modifies the value based on the rarity
            if (rarity === "Rare") {
                value *= 1.2;
            }
            else if (rarity === "Epic") {
                value *= 1.5;
            }
            else if (rarity === "Legendary") {
                value *= 2;
            }

            // Adds the new loot to the loot array
            loot.push({ name: name, value: value, rarity: rarity, quantity: quantity});
        }
        else{
            // Adds the entered quantity to the existing loot
            loot[index].quantity += quantity;
        }

        // Resets the name, value, quantity, and message variables
        lootName.value = "";
        lootValue.value = "";
        lootQuantity.value = "";
        messageAdd.innerHTML = "";

        // Updates the webpage with the new loot and saves the new state
        saveState();
        updateUI();
    }
}

function updateUI() {
    // Description: Updates the webpage with the new loot and the total value of the loot
    // Input: None
    // Output: Rerenders the whole webpage when state changes

    // Initializes Variables
    let size = Number(partySize.value);
    let total = 0;

    // Input Validation
    if (loot.length > 0) {
        // Hide "no loot message"
        noLootMessage.classList.add("hidden");
        totalLootSplit.classList.remove("hidden");
        lootPerMember.classList.remove("hidden");
        lootRows.innerHTML = "";

        // Adds a line in lootRow for each piece of loot
        for (let i = 0; i < loot.length; i++) {
            total += loot[i].value * loot[i].quantity;

            let row = document.createElement("div");
            row.className = "loot-row";

            let nameCell = document.createElement("div");
            nameCell.className = "loot-cell";
            nameCell.innerText = `${loot[i].rarity} ${loot[i].name}`;

            let valueCell = document.createElement("div");
            valueCell.className = "loot-cell";
            valueCell.innerText = loot[i].value.toFixed(2);

            let quantityCell = document.createElement("div");
            quantityCell.className = "loot-cell";
            quantityCell.innerText = loot[i].quantity;

            let actionCell = document.createElement("div");
            actionCell.className = "loot-cell loot-actions";

            let removeBtn = document.createElement("button");
            removeBtn.innerText = "Remove";
            removeBtn.addEventListener("click", function () {
                removeLoot(i);
            });

            actionCell.appendChild(removeBtn);

            row.appendChild(nameCell);
            row.appendChild(valueCell);
            row.appendChild(quantityCell);
            row.appendChild(actionCell);

            lootRows.appendChild(row);
        }

        // Calculates the guild tax
        let tax = guildTax(total);

        // Creates a row for the guild tax if the guild tax is above 0
        if (tax.taxAmount > 0) {
            let taxRow = document.createElement("div");
            taxRow.className = "loot-row";

            let labelCell = document.createElement("div");
            labelCell.className = "loot-cell";
            labelCell.innerText = `Guild Tax (${tax.taxRate * 100}%)`;

            let valueCell = document.createElement("div");
            valueCell.className = "loot-cell";
            valueCell.innerText = `- ${tax.taxAmount.toFixed(2)}`;

            let emptyCell1 = document.createElement("div");
            emptyCell1.className = "loot-cell";

            let emptyCell2 = document.createElement("div");
            emptyCell2.className = "loot-cell";

            taxRow.appendChild(labelCell);
            taxRow.appendChild(valueCell);
            taxRow.appendChild(emptyCell1);
            taxRow.appendChild(emptyCell2);

            lootRows.appendChild(taxRow);

        }

        // Updates the total loot with the the new total
        totalLoot.innerHTML= tax.finalTotal.toFixed(2);

        if (!isNaN(size) && size >= 1) {
            // Updates the totalLootSplit and lootPerMember based on the new total
            totalLootSplit.innerHTML = `Total Loot: $${tax.finalTotal.toFixed(2)}`;
            lootPerMember.innerHTML = `Loot Per Party Member: $${(tax.finalTotal / size).toFixed(2)}`;

            // Enables the splitLootButton if valid input
            splitLootButton.disabled = false;
        }
        else {
            totalLootSplit.innerHTML = "Enter valid party size";
            lootPerMember.innerHTML = "Enter valid party size";

            // Disables the splitLootButton if invalid input
            splitLootButton.disabled = true;
        }
    }
    else {
        // Empties state
        lootRows.innerHTML = "";
        noLootMessage.classList.remove("hidden");

        totalLoot.innerHTML = "0.00";
        totalLootSplit.classList.add("hidden");
        lootPerMember.classList.add("hidden");
        splitLootButton.disabled = true;
    }
}

function removeLoot(index) {
    // Description: Removes loot from the loot array
    // Input: An index as an integer
    // Output: Removes loot from the loot array

    loot.splice(index, 1);
    saveState();
    updateUI();
}

function saveState() {
    // Description: Saves the current state
    // Input: None
    // Output: Stores the current state

    let state = { loot: loot, partySize: Number(partySize.value) };

    // Stores the current states using the storage key
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function restoreState() {
    // Description: Restores the saved state
    // Input: None
    // Output: Loads the saved state or returns if there is no saved state

    // Stores the saved state
    let saved = localStorage.getItem(STORAGE_KEY);

    // If the state doesn't exist it returns
    if (!saved) {
        return;
    }

    // Parses the saved state. If it crashes, returns 
    let parsed;
    try {
        parsed = JSON.parse(saved);
    }
    catch {
        return;
    }

    // If the parsed data isn't an object it returns
    if (!parsed || typeof parsed !== "object") {
        return;
    }

    // Checks if the parsed loot is an array
    if (Array.isArray(parsed.loot)) {
        loot = [];

        // Loops through each item of the parsed loot array. Validates for if the item has all the proper data types and values before adding to the loot array
        for (let item of parsed.loot) {
            if (typeof item.name === "string" && item.name.trim() !== "" && !isNaN(item.value) && item.value >= 0 && !isNaN(item.quantity) && item.quantity >= 1) {
                loot.push(item);
            }
        }
    }

    // Sets the partySize if it exists and is greater than 1
    if (!isNaN(parsed.partySize) && parsed.partySize >= 1) {
        partySize.value = parsed.partySize;
    }
}

function resetAll() {
    // Description: Resets the current state
    // Input: None
    // Output: Resets the current state to the default

    loot = [];

    partySize.value = 1;

    localStorage.removeItem(STORAGE_KEY);

    updateUI();
}

function rarityGenerate() {
    // Description: Generates a rarity
    // Input: None
    // Output: Text representing the generated rarity

    // Generates a random number between 0.00 and 1.00
    let roll = Math.random();

    // Determines the rarity based on the roll
    if (roll < 0.7) {
        return "Common";
    }
    else if (roll < 0.9) {
        return "Rare";
    }
    else if (roll < 0.99) {
        return "Epic";
    }
    else {
        return "Legendary";
    }
}

function guildTax(value) {
    // Description: Calculate tax based on the total
    // Input: A number for the value
    // Output: An object containing the tax percentage as a decimal and the resulting total

    // Initializes Variables
    let taxRate = 0;

    // Determines the tax amount
    if (value >= 500) {
        taxRate = 0.3;
    }
    else if (value >= 250) {
        taxRate = 0.2;
    }
    else if (value >= 100) {
        taxRate = 0.1;
    }

    // Calculates the tax values
    let taxAmount = value * taxRate;
    let finalTotal = value - taxAmount;

    return { taxRate:taxRate, taxAmount: taxAmount, finalTotal:finalTotal };
}

// Restores the previous state and updates the UI upon a reload
restoreState();
updateUI();