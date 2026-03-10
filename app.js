const BASE_URL = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

const populateSelect = (select, filter = "", initial = false) => {
    let selectedValue = select.value;
    select.innerHTML = "";
    filter = filter.toLowerCase();
    for (let currCode in countryList) {
        let countryCode = countryList[currCode];

        let countryName = "";
        try {
            countryName = regionNames.of(countryCode).toLowerCase();
        } catch (e) { }

        let matches = currCode.toLowerCase().includes(filter) ||
            countryCode.toLowerCase().includes(filter) ||
            countryName.includes(filter) ||
            (filter === "usa" && currCode === "USD") ||
            (filter === "ind" && currCode === "INR") ||
            (filter === "uae" && currCode === "AED") ||
            (filter === "uk" && currCode === "GBP") ||
            (filter === "eng" && currCode === "GBP") ||
            (filter === "russia" && currCode === "RUB") ||
            (filter === "aus" && currCode === "AUD") ||
            (filter === "nz" && currCode === "NZD");

        if (filter && !matches) {
            continue;
        }
        let newOption = document.createElement("option");
        newOption.innerText = currCode;
        newOption.value = currCode;

        if (initial) {
            if (select.name === "From" && currCode === "USD") {
                newOption.selected = true;
            } else if (select.name === "to" && currCode === "INR") {
                newOption.selected = true;
            }
        } else if (currCode === selectedValue) {
            newOption.selected = true;
        }
        select.append(newOption);
    }
    // Set to first available option if current selection is filtered out
    if (select.options.length > 0 && select.selectedIndex === -1) {
        select.selectedIndex = 0;
    }
};

for (let select of dropdowns) {
    populateSelect(select, "", true);
    select.addEventListener("change", (evt) => {
        updateFlag(evt.target);
        const amount = document.querySelector(".amount input");
        amount.value = "1";
        updateExchangeRate();
    });
}

const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");

const updateFlag = (element) => {
    let currCode = element.value;
    let countryCode = countryList[currCode];
    if (!countryCode) return;
    let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`
    let img = element.parentElement.querySelector("img");
    img.src = newSrc;
}

const updateExchangeRate = async () => {
    let amount = document.querySelector(".amount input");
    let amtVal = amount.value;
    if (amtVal === "" || amtVal < 1) {
        amtVal = 1;
        amount.value = "1";
    }

    if (!fromCurr.value || !toCurr.value) {
        msg.innerText = "Please select valid currencies";
        return;
    }

    const URL = `${BASE_URL}/${fromCurr.value.toLowerCase()}.json`;

    try {
        let response = await fetch(URL);
        let data = await response.json();

        if (data && data[fromCurr.value.toLowerCase()]) {
            let rate = data[fromCurr.value.toLowerCase()][toCurr.value.toLowerCase()];

            if (rate !== undefined) {
                let finalAmount = (amtVal * rate).toFixed(2);
                msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
            } else {
                msg.innerText = "Exchange rate not available";
            }
        } else {
            msg.innerText = "Error fetching exchange rates";
        }
    } catch (error) {
        console.error("Error fetching rate:", error);
        msg.innerText = "Failed to fetch exchange rates";
    }
};

const swapIcon = document.getElementById("swapIcon");
const searchFrom = document.getElementById("searchFrom");
const searchTo = document.getElementById("searchTo");

searchFrom.addEventListener("input", (e) => {
    populateSelect(fromCurr, e.target.value);
    updateFlag(fromCurr);
});

searchTo.addEventListener("input", (e) => {
    populateSelect(toCurr, e.target.value);
    updateFlag(toCurr);
});

swapIcon.addEventListener("click", () => {
    let temp = fromCurr.value;

    // Clear filters to ensure target option exists before swapping
    searchFrom.value = "";
    searchTo.value = "";
    populateSelect(fromCurr);
    populateSelect(toCurr);

    fromCurr.value = toCurr.value;
    toCurr.value = temp;

    updateFlag(fromCurr);
    updateFlag(toCurr);
    updateExchangeRate();
});

btn.addEventListener("click", (evt) => {
    evt.preventDefault();
    updateExchangeRate();
});

window.addEventListener("load", () => {
    updateExchangeRate();
});