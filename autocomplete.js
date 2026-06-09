
/* =========================================================
   🚀 COMPLETE BOOKING SYSTEM
   ✅ AUTOCOMPLETE
   ✅ ONE WAY
   ✅ RETURN
   ✅ VIA POINTS
   ✅ RETURN VIA
   ✅ DISTANCE API
   ✅ VEHICLES
   ✅ STEP 1 → STEP 2
   ✅ STEP 2 → STEP 3
   ✅ BACK BUTTONS
   ✅ COMPLETE FINAL BOOKING OBJECT
========================================================= */

/* =========================================================
   🌍 API URLS
========================================================= */

const API_URL =
    "https://www.nexustechnologys.com/api/services/search";

const VEHICLE_API_URL =
    "https://www.nexustechnologys.com/api/enumerations/get";

/* =========================================================
   🛠 HELPERS
========================================================= */

function getEl(id) {
    return document.getElementById(id);
}

function setText(id, value) {

    let el = getEl(id);

    if (!el) return;

    if (value === null || value === undefined) {
        el.innerText = "";
        return;
    }

    let text = String(value);

    // ===============================
    // REMOVE BRACKETS (POSTCODE FIX)
    // ===============================
    text = text.replace(/[()\[\]]/g, "");

    // ===============================
    // CAPITAL LETTER FIX
    // ===============================
    text = text.toUpperCase();

    el.innerText = text;
}

function show(selector) {

    let el = document.querySelector(selector);

    if (el) {
        el.style.display = "block";
    }
}

function hide(selector) {

    let el = document.querySelector(selector);

    if (el) {
        el.style.display = "none";
    }
}
function normalizeInput(el) {
    if (!el) return;

    el.addEventListener("input", function () {

        // uppercase live typing
        this.value = this.value.toUpperCase();

        // remove postcode brackets
        this.value = this.value.replace(/[()\[\]]/g, "");
    });
}
/* =========================================================
   ✈️ AIRPORT FIELDS TOGGLE
========================================================= */

function toggleAirportFields(locationText = "") {

    let airportBox = getEl("airportExtraFields");

    if (!airportBox) return;

    let text = (locationText || "").toLowerCase();

    // ✈️ SMART MATCH
    let isAirport =
        text.includes("airport") ||
        text.includes("air port") ||
        text.includes("a h") ||
        text.includes("ah") ||
        text.includes("intl") ||
        text.includes("international") ||
        text.includes("terminal");

    if (isAirport) {

        show("#airportExtraFields");

    } else {

        hide("#airportExtraFields");

        // CLEAR FIELDS
        let flight = getEl("flightNo");
        let from = getEl("arrivingFrom");

        if (flight) flight.value = "";
        if (from) from.value = "";
    }
}

/* =========================================================
   🔎 AUTOCOMPLETE
========================================================= */

function setupAutocomplete(inputId, listId, latId, lngId) {

    let input = getEl(inputId);
    let list = getEl(listId);
    let latField = getEl(latId);
    let lngField = getEl(lngId);

    if (!input || !list) return;

    let debounceTimer;
    let activeIndex = -1;
    let items = [];

    /* =========================
       CLEAN TEXT
    ========================= */

    function cleanText(text) {

        return (text || "")
            .replace(/[()\[\]]/g, "")
            .replace(/['"]/g, "")
            .toUpperCase()
            .trim();
    }

    /* =========================
       ACTIVE ITEM
    ========================= */

    function renderActive() {

        items = list.querySelectorAll(".list-group-item");

        if (!items.length) return;

        items.forEach(el =>
            el.classList.remove("active")
        );

        if (activeIndex >= items.length)
            activeIndex = 0;

        if (activeIndex < 0)
            activeIndex = items.length - 1;

        let el = items[activeIndex];

        if (el) {

            el.classList.add("active");

            el.scrollIntoView({
                block: "nearest",
                behavior: "smooth"
            });
        }
    }

    /* =====================================================
       ✈️ LIVE AIRPORT CHECK
    ===================================================== */

    input.addEventListener("input", function () {

        toggleAirportFields(this.value);

    });

    /* =========================
       KEYBOARD NAVIGATION
    ========================= */

    input.addEventListener("keydown", function (e) {

        let items = list.querySelectorAll(".list-group-item");

        if (!items.length) return;

        // ⬇️ DOWN
        if (e.key === "ArrowDown") {

            e.preventDefault();

            activeIndex++;

            if (activeIndex >= items.length)
                activeIndex = 0;

            renderActive();
        }

        // ⬆️ UP
        else if (e.key === "ArrowUp") {

            e.preventDefault();

            activeIndex--;

            if (activeIndex < 0)
                activeIndex = items.length - 1;

            renderActive();
        }

        // ✅ ENTER
        else if (e.key === "Enter") {

            e.preventDefault();

            if (items[activeIndex]) {
                items[activeIndex].click();
            }
        }

        // ❌ ESC
        else if (e.key === "Escape") {

            list.innerHTML = "";
            activeIndex = -1;
        }
    });

    /* =========================
       SEARCH INPUT
    ========================= */

    input.addEventListener("input", function () {

        clearTimeout(debounceTimer);

        debounceTimer = setTimeout(async () => {

            let query = input.value.trim();

            activeIndex = -1;

            if (query.length < 2) {

                list.innerHTML = "";
                return;
            }

            list.innerHTML =
                `<div class="list-group-item">
                    Loading...
                </div>`;

            try {

                let res =
                    await fetch(`${API_URL}?search=${query}`);

                let data = await res.json();

                let results = data.result || [];

                list.innerHTML = "";

                if (!results.length) {

                    list.innerHTML =
                        `<div class="list-group-item">
                            No results found
                        </div>`;

                    return;
                }

                results.forEach((item, index) => {

                    let div =
                        document.createElement("div");

                    div.classList.add("list-group-item");

                    let locationText =
                        `${cleanText(item.name)} ${cleanText(item.postcode)}`;

                    div.innerText = locationText;

                    /* =========================
                       SELECT LOCATION
                    ========================= */

                    div.addEventListener("click", () => {

                        input.value = locationText;

                        // ✈️ AIRPORT CHECK AFTER SELECT
                        toggleAirportFields(locationText);

                        // SAVE LAT LNG
                        if (latField)
                            latField.value = item.lat;

                        if (lngField)
                            lngField.value = item.lon;

                        // CLEAR LIST
                        list.innerHTML = "";

                        activeIndex = -1;

                        // UPDATE DISTANCE
                        updateDistance();
                    });

                    list.appendChild(div);
                });

                items =
                    list.querySelectorAll(".list-group-item");

                activeIndex = 0;

                renderActive();

            } catch (err) {

                console.error(err);

                list.innerHTML =
                    `<div class="list-group-item">
                        Error loading data
                    </div>`;
            }

        }, 300);
    });

    /* =========================
       OUTSIDE CLICK CLOSE
    ========================= */

    document.addEventListener("click", function (e) {

        if (
            !input.contains(e.target) &&
            !list.contains(e.target)
        ) {

            list.innerHTML = "";
            activeIndex = -1;
        }
    });
}
/* =========================================================
   🔄 MAIN SWAP
========================================================= */

function swapMainLocations() {

    let pickup = getEl("pickup");
    let dropoff = getEl("dropoff");

    let pickupLat = getEl("pickupLat");
    let pickupLng = getEl("pickupLng");

    let dropoffLat = getEl("dropoffLat");
    let dropoffLng = getEl("dropoffLng");

    if (!pickup || !dropoff) return;

    [pickup.value, dropoff.value] =
        [dropoff.value, pickup.value];

    [pickupLat.value, dropoffLat.value] =
        [dropoffLat.value, pickupLat.value];

    [pickupLng.value, dropoffLng.value] =
        [dropoffLng.value, pickupLng.value];

    updateDistance();
}

/* =========================================================
   🔁 RETURN SWAP
========================================================= */

function swapReturnLocations() {

    let pickup = getEl("returnPickup");
    let dropoff = getEl("returnDropoff");

    let pickupLat = getEl("returnPickupLat");
    let pickupLng = getEl("returnPickupLng");

    let dropoffLat = getEl("returnDropoffLat");
    let dropoffLng = getEl("returnDropoffLng");

    if (!pickup || !dropoff) return;

    [pickup.value, dropoff.value] =
        [dropoff.value, pickup.value];

    [pickupLat.value, dropoffLat.value] =
        [dropoffLat.value, pickupLat.value];

    [pickupLng.value, dropoffLng.value] =
        [dropoffLng.value, pickupLng.value];

    updateDistance();
}

/* =========================================================
   ➕ VIA POINTS
========================================================= */

let viaCount = 0;
const maxVia = 2;

function initViaPoints() {

    let addViaBtn = getEl("addVia");

    if (!addViaBtn) return;

    addViaBtn.addEventListener("click", function () {

        if (viaCount >= maxVia) {
            alert("Maximum 2 via points allowed");
            return;
        }

        viaCount++;

        let id = `via${viaCount}`;

        let html = `
        <div class="mb-3 position-relative via-point">

            <label class="form-label">
                Via Point ${viaCount}
            </label>

             <!-- LEFT ICON -->
    <span class="input-left-icon   icon-via">
        <i class="fas fa-map-marker-alt"></i>
    </span>

            <input
                type="text"
                id="${id}"
                class="form-control via-input"
                placeholder="ENTER VIA LOCATION"
                autocomplete="off"
                spellcheck="false"
                name="via_${Date.now()}"
            >

    <button type="button" class="remove-via btn btn-danger btn-sm">
    <i class="fa-solid fa-xmark"></i>
</button>

            <div id="${id}List" class="list-group" tabindex="0"></div>

            <input type="hidden" id="${id}Lat">
            <input type="hidden" id="${id}Lng">

        </div>
        `;

        getEl("viaContainer")
            ?.insertAdjacentHTML("beforeend", html);

        let input = getEl(id);

        // =========================
        // AUTO CAPITAL + CLEAN
        // =========================
        input?.addEventListener("input", function () {

            this.value = this.value
                .toUpperCase()
                .replace(/[()\[\]]/g, "");
        });

        setupAutocomplete(
            id,
            `${id}List`,
            `${id}Lat`,
            `${id}Lng`
        );
    });

    document.addEventListener("click", function (e) {

        let removeBtn = e.target.closest(".remove-via");

        if (removeBtn) {

            removeBtn.closest(".via-point").remove();

            if (viaCount > 0) {
                viaCount--;
            }

            updateDistance();
        }
    });
}

/* =========================================================
   🔁 RETURN VIA POINTS
========================================================= */

function initReturnVia() {

    let btn = getEl("addReturnVia");

    if (!btn) return;

    btn.addEventListener("click", function () {

        let existing =
            document.querySelectorAll(
                "#returnViaContainer .via-point"
            ).length;

        if (existing >= 2) {
            alert("Maximum 2 return via points allowed");
            return;
        }

        let id = `returnVia_${Date.now()}`;

        let html = `
        <div class="mb-3 position-relative via-point">

            <label class="form-label">
                Return Via
            </label>

                <!-- LEFT ICON -->
    <span class="input-left-icon   icon-via">
        <i class="fas fa-map-marker-alt"></i>
    </span>

            <input
                type="text"
                id="${id}"
                class="form-control via-input"
                placeholder="RETURN VIA"
                autocomplete="off"
                spellcheck="false"
                name="return_via_${Date.now()}"
            >

     <button type="button" class="remove-via btn btn-danger btn-sm">
    <i class="fa-solid fa-xmark"></i>
</button>

            <div id="${id}List" class="list-group" tabindex="0"></div>

            <input type="hidden" id="${id}Lat">
            <input type="hidden" id="${id}Lng">

        </div>
        `;

        getEl("returnViaContainer")
            ?.insertAdjacentHTML("beforeend", html);

        let input = getEl(id);

        // =========================
        // AUTO CAPITAL + CLEAN
        // =========================
        input?.addEventListener("input", function () {

            this.value = this.value
                .toUpperCase()
                .replace(/[()\[\]]/g, "");
        });

        setupAutocomplete(
            id,
            `${id}List`,
            `${id}Lat`,
            `${id}Lng`
        );
    });
}
/* =========================================================
   📅 DATE TIME
========================================================= */
function format24HourTime(date) {

    let hours = date.getHours();
    let minutes = date.getMinutes();

    hours = String(hours).padStart(2, "0");
    minutes = String(minutes).padStart(2, "0");

    return `${hours}:${minutes}`;
}

function setDefaultDateTime() {

    let now = new Date();

    let date = now.toISOString().split("T")[0];
    let time = format24HourTime(now);

    if (getEl("bookingDate")) {
        getEl("bookingDate").value = date;
    }

    if (getEl("bookingTime")) {
        getEl("bookingTime").value = time;
    }
}

function setReturnDateTimeAuto() {

    let now = new Date();

    let date = now.toISOString().split("T")[0];
    let time = format24HourTime(now);

    if (getEl("returnDate")) {
        getEl("returnDate").value = date;
    }

    if (getEl("returnTime")) {
        getEl("returnTime").value = time;
    }
}
// function setReturnDateTimeAuto() {

//     let now = new Date();

//     let date =
//         now.toISOString().split("T")[0];

//     let time =
//         now.toTimeString().slice(0, 5);

//     if (getEl("returnDate")) {
//         getEl("returnDate").value = date;
//     }

//     if (getEl("returnTime")) {
//         getEl("returnTime").value = time;
//     }
// }

/* =========================================================
   🔁 RETURN TOGGLE
========================================================= */

function clearReturnFields() {

    [
        "returnPickup",
        "returnDropoff",
        "returnPickupLat",
        "returnPickupLng",
        "returnDropoffLat",
        "returnDropoffLng"
    ].forEach(id => {

        let el = getEl(id);

        if (el) {
            el.value = "";
        }
    });
}

function toggleReturnSection() {

    let returnTrip = getEl("returnTrip");

    if (!returnTrip) return;

    if (returnTrip.checked) {

        show("#returnSection");
        show("#returnDistanceRow");
        show("#returnETARow");

        // ✅ ADD THIS LINE (IMPORTANT)
        show("#s3ReturnNotesGroup");

        setReturnDateTimeAuto();

    } else {

        hide("#returnSection");
        hide("#returnDistanceRow");
        hide("#returnETARow");

        // ✅ ADD THIS LINE (IMPORTANT)
        hide("#s3ReturnNotesGroup");

        setText("returnDistance", "0 miles");
        setText("returnETA", "0 min");

        clearReturnFields();
    }
}
/* =========================================================
   📍 DISTANCE API
========================================================= */

/* =================================================
   ⏱️ DURATION FORMATTER
================================================= */

// function formatDuration(seconds) {

//     seconds = Math.round(seconds);

//     let hrs = Math.floor(seconds / 3600);
//     let mins = Math.floor((seconds % 3600) / 60);
//     let secs = seconds % 60;

//     let result = "";

//     if (hrs > 0) result += `${hrs}h `;
//     if (mins > 0) result += `${mins}min `;
//     if (secs > 0) result += `${secs}sec`;

//     return result.trim() || "0sec";
// }
function formatDuration(seconds) {

    let hours = Math.floor(seconds / 3600);
    let minutes = Math.ceil((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }

    return `${minutes}m`;
}


/* =================================================
   🚗 DISTANCE + TIME CALCULATION
================================================= */

async function updateDistance() {

    try {

        let isReturn = getEl("returnTrip")?.checked;

        let oneWayMiles = 0;
        let returnMiles = 0;

        let oneWayTime = 0;
        let returnTime = 0;

        /* =================================================
           🚗 ONE WAY
        ================================================= */

        let pickup = getEl("pickup")?.value.trim();
        let dropoff = getEl("dropoff")?.value.trim();

        let lat1 = getEl("pickupLat")?.value;
        let lon1 = getEl("pickupLng")?.value;

        let lat2 = getEl("dropoffLat")?.value;
        let lon2 = getEl("dropoffLng")?.value;

        if (pickup && dropoff && lat1 && lon1 && lat2 && lon2) {

            let coords = `${lon1},${lat1}`;

            document.querySelectorAll("#viaContainer .via-point")
                .forEach(via => {

                    let viaInput = via.querySelector("input[type='text']");
                    let lat = via.querySelector("input[id$='Lat']")?.value;
                    let lng = via.querySelector("input[id$='Lng']")?.value;

                    if (viaInput?.value && lat && lng) {
                        coords += `;${lng},${lat}`;
                    }
                });

            coords += `;${lon2},${lat2}`;

            let url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=false`;

            let res = await fetch(url);
            let data = await res.json();

            if (data?.routes?.length) {

                let route = data.routes[0];

                oneWayMiles = (route.distance / 1609.34).toFixed(2);

                oneWayTime = route.duration; // ✅ seconds

                setText("oneWayDistance", oneWayMiles + " miles");
                setText("oneWayETA", formatDuration(oneWayTime));
            }

        } else {

            setText("oneWayDistance", "0 miles");
            setText("oneWayETA", "0sec");
        }

        /* =================================================
           🔁 RETURN
        ================================================= */

        if (isReturn) {

            let returnPickup = getEl("returnPickup")?.value.trim();
            let returnDropoff = getEl("returnDropoff")?.value.trim();

            let rlat1 = getEl("returnPickupLat")?.value;
            let rlon1 = getEl("returnPickupLng")?.value;

            let rlat2 = getEl("returnDropoffLat")?.value;
            let rlon2 = getEl("returnDropoffLng")?.value;

            if (returnPickup && returnDropoff && rlat1 && rlon1 && rlat2 && rlon2) {

                let coords = `${rlon1},${rlat1}`;

                document.querySelectorAll("#returnViaContainer .via-point")
                    .forEach(via => {

                        let viaInput = via.querySelector("input[type='text']");
                        let lat = via.querySelector("input[id$='Lat']")?.value;
                        let lng = via.querySelector("input[id$='Lng']")?.value;

                        if (viaInput?.value && lat && lng) {
                            coords += `;${lng},${lat}`;
                        }
                    });

                coords += `;${rlon2},${rlat2}`;

                let url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=false`;

                let res = await fetch(url);
                let data = await res.json();

                if (data?.routes?.length) {

                    let route = data.routes[0];

                    returnMiles = (route.distance / 1609.34).toFixed(2);

                    returnTime = route.duration; // ✅ seconds

                    setText("returnDistance", returnMiles + " miles");
                    setText("returnETA", formatDuration(returnTime));

                    show("#returnDistanceRow");
                    show("#returnETARow");
                }

            } else {

                setText("returnDistance", "0 miles");
                setText("returnETA", "0sec");

                hide("#returnDistanceRow");
                hide("#returnETARow");
            }
        }

        /* =================================================
           RETURN DATA
        ================================================= */

        return {
            oneWay: oneWayMiles,
            returnWay: returnMiles,
            oneWayTime,
            returnTime
        };

    } catch (err) {

        console.error("Distance Error:", err);

        setText("oneWayDistance", "0 miles");
        setText("returnDistance", "0 miles");
        setText("oneWayETA", "0sec");
        setText("returnETA", "0sec");

        return {
            oneWay: 0,
            returnWay: 0,
            oneWayTime: 0,
            returnTime: 0
        };
    }
}

/* =========================================================
   🚘 VEHICLES
========================================================= */

let selectedVehicleIndex = null;
let selectedVehicle = null;
let vehiclesData = [];

async function loadVehicles() {

    try {

        let response =
            await fetch(VEHICLE_API_URL);

        let data = await response.json();

        vehiclesData = data.vehicle_types || [];

        renderVehicles();

    } catch (error) {

        console.error("Vehicle Error:", error);
    }
}


function renderVehicles() {

    let container =
        getEl("vehicleList");

    if (!container) return;

    container.innerHTML = "";

    vehiclesData.forEach((vehicle, index) => {

        let imageUrl =
            vehicle.image || "car.png";

        if (
            imageUrl &&
            !imageUrl.startsWith("http")
        ) {

            imageUrl =
                "https://www.nexustechnologys.com" +
                imageUrl;
        }
        container.innerHTML += `
<div
    class="step2-vehicle ${selectedVehicleIndex === index ? "active" : ""}"
    onclick="selectVehicle(${index})"
>

    <!-- 1️⃣ NAME -->
    <div class="vehicle-name">
        <h3>${vehicle.name || "Vehicle"}</h3>
    </div>

    <!-- 2️⃣ IMAGE -->
    <div class="vehicle-image">

        <img
            src="${imageUrl}"
            onerror="this.src='car.png'"
        >

    </div>

    <!-- 3️⃣ DETAILS -->
    <div class="car-icons">

        <span>👥Passengers ${vehicle.passengers ?? 0}</span>

        <span>🧳Suitcases ${vehicle.luggages ?? 0}</span>

        <span>💼Cabin Size Cases ${vehicle.hand_luggages ?? 0}</span>

    </div>

</div>
`;

        // container.innerHTML += `
        // <div
        //     class="step2-vehicle
        //     ${selectedVehicleIndex === index ? "active" : ""}"
        //     onclick="selectVehicle(${index})"
        // >

        //     <div class="vehicle-image">

        //         <img
        //             src="${imageUrl}"
        //             onerror="this.src='car.png'"
        //         >

        //     </div>

        //     <div class="vehicle-content">

        //         <h3>${vehicle.name || "Vehicle"}</h3>

        //         <div class="car-icons">

        //             <span>
        //                 👥 ${vehicle.passengers ?? 0}
        //             </span>

        //             <span>
        //                 🧳 ${vehicle.luggages ?? 0}
        //             </span>

        //             <span>
        //                 💼 ${vehicle.hand_luggages ?? 0}
        //             </span>

        //         </div>

        //     </div>

        // </div>
        // `;
    });
}

function selectVehicle(index) {

    selectedVehicleIndex = index;

    selectedVehicle =
        vehiclesData[index];

    renderVehicles();

    console.log(
        "✅ Selected Vehicle:",
        selectedVehicle
    );
}

/* =====================================================
   🚀 INIT (FIXED CLEAN VERSION)
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================
       🔎 AUTOCOMPLETE INIT
    ========================= */

    setupAutocomplete(
        "pickup",
        "pickupList",
        "pickupLat",
        "pickupLng"
    );

    setupAutocomplete(
        "dropoff",
        "dropoffList",
        "dropoffLat",
        "dropoffLng"
    );

    setupAutocomplete(
        "returnPickup",
        "returnPickupList",
        "returnPickupLat",
        "returnPickupLng"
    );

    setupAutocomplete(
        "returnDropoff",
        "returnDropoffList",
        "returnDropoffLat",
        "returnDropoffLng"
    );

    /* =========================
       INPUT NORMALIZATION
    ========================= */

    normalizeInput(getEl("pickup"));
    normalizeInput(getEl("dropoff"));
    normalizeInput(getEl("returnPickup"));
    normalizeInput(getEl("returnDropoff"));

    /* =========================
       DATE TIME
    ========================= */

    setDefaultDateTime();

    /* =========================
       VIA POINTS
    ========================= */

    initViaPoints();
    initReturnVia();

    /* =========================
       RETURN SECTION
    ========================= */

    toggleReturnSection();

    /* =========================
       VEHICLES
    ========================= */

    loadVehicles();

    /* =========================
       SWAP BUTTONS
    ========================= */

    document.querySelector(".swap-icon")
        ?.addEventListener("click", swapMainLocations);

    getEl("swapReturn")
        ?.addEventListener("click", swapReturnLocations);

    /* =========================
       RETURN TOGGLE
    ========================= */

    getEl("oneWay")
        ?.addEventListener("change", toggleReturnSection);

    getEl("returnTrip")
        ?.addEventListener("change", toggleReturnSection);

    /* =====================================================
      airport charges
     ===================================================== */
    async function loadAirportCharges() {
        try {
            const response = await fetch(
                "https://www.nexustechnologys.com/api/airports/get?company_id=1"
            );

            const data = await response.json();

            if (!data.status) return;

            const airports = data.locations;

            // Airport charges map
            const charges = {
                heathrow: "0.00",
                gatwick: "0.00",
                luton: "0.00",
                stansted: "0.00",
                londoncity: "0.00",
            };

            airports.forEach((airport) => {
                const name = airport.name.toLowerCase();

                if (name.includes("heathrow")) {
                    charges.heathrow = airport.dropoff_charges;
                } else if (name.includes("gatwick")) {
                    charges.gatwick = airport.dropoff_charges;
                } else if (name.includes("luton")) {
                    charges.luton = airport.dropoff_charges;
                } else if (name.includes("stansted")) {
                    charges.stansted = airport.dropoff_charges;
                } else if (name.includes("london city")) {
                    charges.londoncity = airport.dropoff_charges;
                }
            });

            document.getElementById("heathrowCharge").textContent =
                `Heathrow £${charges.heathrow}`;

            document.getElementById("gatwickCharge").textContent =
                `Gatwick £${charges.gatwick}`;

            document.getElementById("lutonCharge").textContent =
                `Luton £${charges.luton}`;

            document.getElementById("stanstedCharge").textContent =
                `Stansted £${charges.stansted}`;

            document.getElementById("londonCityCharge").textContent =
                `London City Airport £${charges.londoncity}`;

        } catch (error) {
            console.error("Airport charges error:", error);
        }
    }
    /* =====================================================
   STEP 1 → STEP 2
===================================================== */



    getEl("click")?.addEventListener("click", async function () {

        let pickup =
            getEl("pickup")?.value.trim();

        let dropoff =
            getEl("dropoff")?.value.trim();

        let date =
            getEl("bookingDate")?.value;

        let time =
            getEl("bookingTime")?.value;

        if (
            !pickup ||
            !dropoff ||
            !date ||
            !time
        ) {

            alert("Please fill all fields");
            return;
        }

        await updateDistance();

        /* =========================
           STEP 2 DATA
        ========================= */

        setText("showPickup", pickup);
        setText("showDropoff", dropoff);
        setText("showDate", date);
        setText("showTime", time);
        setText("showDistance", getEl("oneWayDistance")?.innerText);

        loadAirportCharges();

        /* =========================
           🔁 RETURN UI CONTROL
        ========================= */

        const isReturn = getEl("returnTrip")?.checked;
        const returnDistanceText = getEl("returnDistance")?.innerText || "0 miles";

        // convert "12.5 miles" → 12.5
        const returnDistanceValue = parseFloat(returnDistanceText.replace(/[^\d.]/g, "")) || 0;

        if (isReturn && returnDistanceValue > 0) {

            show("#returnJourneyBox");

            // fill return UI values
            setText("showReturnPickup", getEl("returnPickup")?.value || "-");
            setText("showReturnDropoff", getEl("returnDropoff")?.value || "-");
            setText("showReturnDate", getEl("returnDate")?.value || "-");
            setText("showReturnTime", getEl("returnTime")?.value || "-");
            setText("showReturnDistance", returnDistanceText);

        } else {

            hide("#returnJourneyBox");
        }

        hide("#booking");
        show(".step2-booking");
    });

    /* =====================================================
    fare api
  ===================================================== */
    /* =========================================================
   💰 FARE CALCULATION API (FIXED)
========================================================= */

    async function calculateFare() {

        try {

            const url = "https://www.nexustechnologys.com/api/fares/calculate-fare";

            const isReturn = getEl("returnTrip")?.checked;

            let oneWayMiles =
                parseFloat(getEl("oneWayDistance")?.innerText.replace(/[^\d.]/g, "")) || 0;

            let returnMiles =
                parseFloat(getEl("returnDistance")?.innerText.replace(/[^\d.]/g, "")) || 0;

            let payload = {
                miles: oneWayMiles,
                return_miles: isReturn ? returnMiles : 0,
                pickup_date: getEl("bookingDate")?.value || "",
                pickup_time: getEl("bookingTime")?.value || "",
                vehicle_type_id: selectedVehicle?.id || 0,
                pickup: getEl("pickup")?.value || "",
                dropoff: getEl("dropoff")?.value || "",
                journey_type_id: isReturn ? 3 : 1,
                return_pickup: isReturn ? getEl("returnPickup")?.value || "" : "",
                return_dropoff: isReturn ? getEl("returnDropoff")?.value || "" : "",
                return_pickup_date: getEl("returnDate")?.value || "",
                return_pickup_time: getEl("returnTime")?.value || ""
            };

            let res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            let result = await res.json();

            console.log("✅ FARE RESPONSE:", result);

            // ✅ FIXED MAPPING (IMPORTANT)
            let oneWayFare = result?.data?.fare || 0;
            let returnFare = result?.data?.return_fare || 0;
            let totalFare = result?.data?.total_fare || 0;

            // 🔥 STORE GLOBAL (FINAL FIX)
            window.fareData = {
                one_way_fare: oneWayFare,
                return_fare: returnFare,
                total_fare: totalFare
            };

            // UI
            setText("s3Fare", "£ " + totalFare);

            console.log("💰 STORED FARE:", window.fareData);

            return window.fareData;

        } catch (error) {

            console.error("❌ FARE ERROR:", error);

            window.fareData = {
                one_way_fare: 0,
                return_fare: 0,
                total_fare: 0
            };

            return window.fareData;
        }
    }
    /* =====================================================
       STEP 2 → STEP 3
    ===================================================== */

    document.querySelector(".next-btn")?.addEventListener("click", async function () {

        if (!selectedVehicle) {
            alert("⚠ Please select a vehicle before continuing");
            return;
        }

        /* =========================
   🚗 VEHICLE SHOW IN STEP 3
========================= */

        if (selectedVehicle) {

            let imageUrl = selectedVehicle.image || "";

            if (imageUrl && !imageUrl.startsWith("http")) {
                imageUrl =
                    "https://www.nexustechnologys.com/" +
                    imageUrl.replace(/^\/+/, "");
            }

            document.getElementById("s3VehicleImage").src =
                imageUrl || "https://via.placeholder.com/300x180";

            document.getElementById("s3VehicleName").innerText =
                selectedVehicle.name || "-";
        }


        let pickup = getEl("pickup")?.value || "-";
        let dropoff = getEl("dropoff")?.value || "-";

        let date = getEl("bookingDate")?.value || "-";
        let time = getEl("bookingTime")?.value || "-";

        let distance =
            getEl("oneWayDistance")?.innerText || "0 miles";

        let returnDistance =
            getEl("returnDistance")?.innerText || "0 miles";

        let passengers =
            parseInt(getEl("passengers")?.value) || 0;

        let luggage =
            parseInt(getEl("luggage")?.value) || 0;

        let handLuggage =
            parseInt(getEl("handLuggage")?.value) || 0;

        const isReturn = getEl("returnTrip")?.checked;

        /* =========================
           🔥 SINGLE FARE CALL ONLY
        ========================= */
        await calculateFare();

        /* =========================
           STEP 3 UI
        ========================= */

        setText("s3Pickup", pickup);
        setText("s3Dropoff", dropoff);
        setText("s3Date", date);
        setText("s3Time", time);

        setText("s3Distance", distance);

        setText("s3Passengers", passengers);
        setText("s3Luggage", luggage);
        setText("s3HandLuggage", handLuggage);
        await calculateFare();

        // FORCE WAIT UNTIL DATA IS READY
        if (!window.fareData || window.fareData.total_fare == null) {
            console.warn("Fare not ready yet, retrying...");
            await new Promise(res => setTimeout(res, 500));
        }

        document.getElementById("s3Fare").innerText =
            "  £" + (window.fareData?.total_fare || "0.00");
        // setText("s3Fare", "£ " + window.fareData.totalFare);

        hide(".step2-booking");
        show(".s3-booking-section");
    });


    /* =====================================================
       🔙 STEP 3 → STEP 2
    ===================================================== */

    document.querySelector(".back-step3")
        ?.addEventListener("click", function () {

            hide(".s3-booking-section");

            show(".step2-booking");
        });

    /* =====================================================
        🔙 STEP 2 → STEP 1
     ===================================================== */

    document.querySelector(".back-step2")
        ?.addEventListener("click", function () {

            hide(".step2-booking");

            show("#booking");
        });





});

// function validateEmail(input) {

//     // lowercase convert
//     input.value = input.value.toLowerCase();

//     // simple email regex
//     let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     // if (input.value === "") {
//     //     input.style.border = "";
//     //     return;
//     // }

//     if (pattern.test(input.value)) {
//         // input.style.border = "2px solid #22c55e"; // green valid
//     } else {
//         //  input.style.border = "2px solid #ef4444"; // red invalid
//     }
// }

function validateMobile(input) {

    // only digits allow + limit 11
    input.value = input.value.replace(/\D/g, "").slice(0, 11);

    if (input.value === "") {
        input.style.border = "";
        return;
    }

    let pattern = /^\d{11}$/;

    if (pattern.test(input.value)) {
        //  input.style.border = "2px solid #22c55e"; // green valid
    } else {
        // input.style.border = "2px solid #ef4444"; // red invalid
    }
}

function validateTelephone(input) {

    input.value = input.value.replace(/\D/g, "").slice(0, 11);


    let pattern = /^\d{11}$/;

    if (pattern.test(input.value)) {
        //  input.style.border = "2px solid #22c55e"; // green valid
    } else {
        // input.style.border = "2px solid #ef4444"; // red invalid
    }
}
/* =========================================================
   🚀 BOOK NOW (STEP 3 FINAL SUBMIT)
========================================================= */
document.getElementById("bookNowBtn")?.addEventListener("click", async function () {

    console.log("🚀 BOOKING STARTED");

    let getVal = (id) => getEl(id)?.value?.trim() || "";

    /* =========================
       👤 CUSTOMER
    ========================= */
    let name = getVal("s3Name").trim() || "Passenger";
    let email = getVal("s3Email").trim() || "abc@mailinator.com";
    let mobile = getVal("s3Mobile");
    let telephone = getVal("s3Telephone");
    let notesText = getVal("s3Notes");
    let return_notesText = getVal("s3ReturnNotes");


    /* =========================
   ✅ VALIDATION (EMAIL + MOBILE + TELEPHONE)
       ========================= */

    //let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let phonePattern = /^\d{11}$/;

    // EMAIL CHECK
    // if (!emailPattern.test(email)) {
    //     alert("❌ Invalid Email Address");
    //     return;
    // }

    // MOBILE CHECK
    if (!phonePattern.test(mobile)) {
        alert("❌ Mobile must be exactly 11 digits");
        return;
    }

    // TELEPHONE CHECK
    // if (!phonePattern.test(telephone)) {
    //     alert("❌ Telephone must be exactly 11 digits");
    //     return;
    // }

    /* =========================
       📍 PICKUP / DROPOFF
    ========================= */
    let pickup = getVal("pickup");
    let pickup_latitude = getVal("pickupLat");
    let pickup_longitude = getVal("pickupLng");

    let dropoff = getVal("dropoff");
    let dropoff_latitude = getVal("dropoffLat");
    let dropoff_longitude = getVal("dropoffLng");

    /* =========================
       🚗 VEHICLE
    ========================= */
    let vehicle_type_id = selectedVehicle?.id || null;

    /* =========================
       📅 DATE TIME
    ========================= */
    let pickup_date = getVal("bookingDate");
    let pickup_time = getVal("bookingTime");

    /* =========================
       🔁 RETURN
    ========================= */
    let isReturn = getEl("returnTrip")?.checked;

    let return_pickup = getVal("returnPickup");
    let return_pickup_latitude = getVal("returnPickupLat");
    let return_pickup_longitude = getVal("returnPickupLng");

    let return_dropoff = getVal("returnDropoff");
    let return_dropoff_latitude = getVal("returnDropoffLat");
    let return_dropoff_longitude = getVal("returnDropoffLng");

    let return_pickup_date = getVal("returnDate");
    let return_pickup_time = getVal("returnTime");

    /* =========================
       👥 PASSENGERS
    ========================= */
    let passengers =
        Number(getEl("passengers")?.value || 0);

    let luggages =
        Number(getEl("luggage")?.value || 0);

    let hand_luggages =
        Number(getEl("handLuggage")?.value || 0);

    /* =========================
       📏 DISTANCE + ETA
    ========================= */
    let miles =
        parseFloat(
            getEl("oneWayDistance")
                ?.innerText
                .replace(/[^\d.]/g, "")
        ) || 0;

    let return_miles =
        parseFloat(
            getEl("returnDistance")
                ?.innerText
                .replace(/[^\d.]/g, "")
        ) || 0;

    let eta =
        getEl("oneWayETA")?.innerText || "";

    /* =========================
       💰 FARES
    ========================= */
    let fareData = window.fareData || {};

    let fares =
        Number(fareData.one_way_fare || 0);

    let return_fare =
        Number(fareData.return_fare || 0);

    let total_charges =
        Number(fares + return_fare);

    /* =========================
       📝 NOTES
    ========================= */
    let notes = notesText
        ? [{
            note: notesText,
            created_at: new Date().toISOString(),
            created_by: name
        }]
        : [];

    let return_notes = return_notesText
        ? [{
            note: return_notesText,
            created_at: new Date().toISOString(),
            created_by: name
        }]
        : [];

    /* =========================
       📦 VIA POINTS
    ========================= */
    let viapoints = [];

    document
        .querySelectorAll("#viaContainer .via-point")
        .forEach(via => {

            viapoints.push({
                viapoint:
                    via.querySelector("input[type='text']")
                        ?.value || "",

                name,
                mobile,

                arrived: null,
                passenger_on_board: null,
                active: false,

                // ✅ ONLY CHANGE (DOUBLE FIX)
                latitude: parseFloat(
                    via.querySelector("input[id$='Lat']")?.value
                ) || null,

                longitude: parseFloat(
                    via.querySelector("input[id$='Lng']")?.value
                ) || null
            });
        });

    /* =========================
       🔁 RETURN VIA
    ========================= */
    let return_viapoints = [];

    document
        .querySelectorAll("#returnViaContainer .via-point")
        .forEach(via => {

            return_viapoints.push({
                viapoint:
                    via.querySelector("input[type='text']")
                        ?.value || "",

                name,
                mobile,

                arrived: null,
                passenger_on_board: null,
                active: false,

                // ✅ ONLY CHANGE (DOUBLE FIX)
                latitude: parseFloat(
                    via.querySelector("input[id$='Lat']")?.value
                ) || null,

                longitude: parseFloat(
                    via.querySelector("input[id$='Lng']")?.value
                ) || null
            });
        });

    /* =========================
       🧾 FINAL PAYLOAD
    ========================= */
    let payload = {

        pickup,
        pickup_latitude: Number(pickup_latitude),
        pickup_longitude: Number(pickup_longitude),
        pickup_door_number: notesText,

        dropoff,
        dropoff_latitude: Number(dropoff_latitude),
        dropoff_longitude: Number(dropoff_longitude),

        viapoints,

        name,
        email,
        mobile,
        telephone,

        pickup_date,
        pickup_time,


        journey_type_id:
            isReturn ? 3 : 1,

        quotation: false,
        sms: true,
        emailFlag: false,

        passengers,
        luggages,
        hand_luggages,

        payment_type_id: 1,

        vehicle_type_id:
            Number(vehicle_type_id || 0),




        fares,
        eta,
        miles,

        booking_status_id: 1,
        booking_type_id: 1,
        booking_source: "web",

        customer: [{
            name,
            email,
            mobile,
            telephone,
            blacklist: false
        }],


        arriving_from:
            getVal("arrivingFrom"),

        flight_number:
            getVal("flightNumber"),

        /* RETURN */

        return_pickup:
            isReturn ? return_pickup : null,

        return_pickup_latitude:
            isReturn
                ? Number(return_pickup_latitude)
                : null,

        return_pickup_longitude:
            isReturn
                ? Number(return_pickup_longitude)
                : null,

        return_dropoff:
            isReturn ? return_dropoff : null,

        return_dropoff_latitude:
            isReturn
                ? Number(return_dropoff_latitude)
                : null,

        return_dropoff_longitude:
            isReturn
                ? Number(return_dropoff_longitude)
                : null,

        return_pickup_date:
            isReturn
                ? return_pickup_date
                : null,

        return_pickup_time:
            isReturn
                ? return_pickup_time
                : null,

        return_viapoints:
            isReturn
                ? return_viapoints
                : [],

        return_vehicle_type_id:
            isReturn
                ? Number(vehicle_type_id || 0)
                : null,



        return_fare:
            isReturn
                ? return_fare
                : 0,

        return_miles:
            isReturn
                ? return_miles
                : 0,

        return_notes:
            isReturn
                ? return_notes
                : [],

        total_charges
    };

    console.log("📦 FINAL PAYLOAD:", payload);

    /* =========================
       🚀 SEND API
    ========================= */
    try {

        let res = await fetch(
            "https://www.nexustechnologys.com/api/bookings/add",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );

        let data = await res.json();

        console.log("✅ RESPONSE:", data);

        if (res.ok) {

            let alertBox =
                document.createElement("div");

            alertBox.innerHTML = `
                <div style="display:flex; gap:12px; align-items:flex-start;">

                    <div style="font-size:22px;">✅</div>

                    <div style="flex:1;">

                        <div style="font-size:18px;font-weight:700;color:#fff;">
                            Booking Successful
                        </div>

                        <div style="font-size:14px;color:#cfd6e4;margin-top:5px;">
                            Your booking has been submitted successfully.
                        </div>

                        <div style="display:flex;justify-content:flex-end;margin-top:15px;">
                            <button id="okBtn" style="
                                background:#4f46e5;
                                color:#fff;
                                border:none;
                                padding:7px 18px;
                                border-radius:7px;
                                cursor:pointer;
                                font-size:13px;
                                font-weight:600;
                            ">
                                OK
                            </button>
                        </div>

                    </div>
                </div>
            `;

            alertBox.style.cssText = `
                position: fixed;
                top: 30px;
                left: 50%;
                transform: translateX(-50%);
                background: #1f2937;
                width: 360px;
                max-width: 90%;
                padding: 20px;
                border-radius: 14px;
                z-index: 999999999;
                box-shadow: 0 15px 40px rgba(0,0,0,0.35);
                font-family: Arial, sans-serif;
                animation: fadeIn 0.3s ease;
            `;

            document.body.appendChild(alertBox);

            let okBtn =
                alertBox.querySelector("#okBtn");

            function closeAlert() {

                alertBox.remove();

                document
                    .querySelectorAll("input, textarea")
                    .forEach(el => {

                        if (
                            el.type !== "radio" &&
                            el.type !== "hidden"
                        ) {
                            el.value = "";
                        }
                    });

                selectedVehicle = null;
                selectedVehicleIndex = null;

                renderVehicles();

                setText("oneWayDistance", "0 miles");
                setText("returnDistance", "0 miles");

                setText("oneWayETA", "0 min");
                setText("returnETA", "0 min");

                hide(".step2-booking");
                hide(".s3-booking-section");

                show("#booking");

                getEl("oneWay").checked = true;

                toggleReturnSection();

                getEl("viaContainer").innerHTML = "";
                getEl("returnViaContainer").innerHTML = "";

                viaCount = 0;

                setDefaultDateTime();

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            }

            // ✅ AUTO CLOSE AFTER 10 SEC
            let timer =
                setTimeout(closeAlert, 10000);

            // ✅ BUTTON CLOSE
            if (okBtn) {

                okBtn.onmouseenter = () => {
                    okBtn.style.background = "#4338ca";
                };

                okBtn.onmouseleave = () => {
                    okBtn.style.background = "#4f46e5";
                };

                okBtn.addEventListener("click", () => {
                    clearTimeout(timer);
                    closeAlert();
                });
            }

        } else {

            console.log(data);

            alert(
                data?.error ||
                "❌ Booking Failed!"
            );
        }

    } catch (err) {

        console.error(err);

        alert("Server Error!");
    }
});




