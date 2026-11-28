
/* =========================================
   IP SUBNET CALCULATOR
   Main JavaScript Logic
========================================= */


/* =========================================
   DOM ELEMENTS
========================================= */

const subnetForm = document.getElementById("subnetForm");

const ipInput = document.getElementById("ipAddress");
const cidrInput = document.getElementById("cidr");

const errorMessage = document.getElementById("errorMessage");

const subnetMaskOutput = document.getElementById("subnetMask");
const networkAddressOutput = document.getElementById("networkAddress");
const broadcastAddressOutput = document.getElementById("broadcastAddress");

const firstHostOutput = document.getElementById("firstHost");
const lastHostOutput = document.getElementById("lastHost");

const totalHostsOutput = document.getElementById("totalHosts");
const usableHostsOutput = document.getElementById("usableHosts");

const cidrNotationOutput = document.getElementById("cidrNotation");

const binaryIPOutput = document.getElementById("binaryIP");
const binaryMaskOutput = document.getElementById("binaryMask");

const copyBtn = document.getElementById("copyBtn");
const resetBtn = document.getElementById("resetBtn");


/* =========================================
   IP VALIDATION
========================================= */

function validateIP(ip) {

    const parts = ip.split(".");

    if (parts.length !== 4) {
        return false;
    }

    for (let part of parts) {

        if (part === "" || !/^\d+$/.test(part)) {
            return false;
        }

        const number = Number(part);

        if (number < 0 || number > 255) {
            return false;
        }

    }

    return true;
}


/* =========================================
   IP ADDRESS TO NUMBER
========================================= */

function ipToNumber(ip) {

    const parts = ip.split(".").map(Number);

    return (
        parts[0] * 16777216 +
        parts[1] * 65536 +
        parts[2] * 256 +
        parts[3]
    );

}


/* =========================================
   NUMBER TO IP ADDRESS
========================================= */

function numberToIP(number) {

    return [
        Math.floor(number / 16777216) % 256,
        Math.floor(number / 65536) % 256,
        Math.floor(number / 256) % 256,
        number % 256
    ].join(".");

}


/* =========================================
   CIDR TO SUBNET MASK
========================================= */

function cidrToMask(cidr) {

    const mask = cidr === 0
        ? 0
        : (0xFFFFFFFF << (32 - cidr)) >>> 0;

    return mask;

}


/* =========================================
   NUMBER TO BINARY
========================================= */

function numberToBinary(number) {

    return number
        .toString(2)
        .padStart(8, "0");

}


/* =========================================
   IP TO BINARY
========================================= */

function ipToBinary(ip) {

    return ip
        .split(".")
        .map(part => numberToBinary(Number(part)))
        .join(".");

}


/* =========================================
   MAIN SUBNET CALCULATION
========================================= */

function calculateSubnet(ip, cidr) {

    const ipNumber = ipToNumber(ip);

    const subnetMask = cidrToMask(cidr);

    // Calculate network address
    const networkAddress = (ipNumber & subnetMask) >>> 0;

    // Calculate broadcast address
    const wildcardMask = (~subnetMask) >>> 0;

    const broadcastAddress =
        (networkAddress | wildcardMask) >>> 0;

    // Total IP addresses
    const totalAddresses = 2 ** (32 - cidr);

    // Host range
    let firstHost;
    let lastHost;
    let usableHosts;

    if (cidr === 32) {

        // Single-address subnet
        firstHost = null;
        lastHost = null;
        usableHosts = 0;

    } else if (cidr === 31) {

        // Point-to-point subnet
        firstHost = networkAddress;
        lastHost = broadcastAddress;
        usableHosts = 2;

    } else {

        firstHost = networkAddress + 1;
        lastHost = broadcastAddress - 1;
        usableHosts = totalAddresses - 2;

    }

    return {

        subnetMask: numberToIP(subnetMask),

        networkAddress: numberToIP(networkAddress),

        broadcastAddress: numberToIP(broadcastAddress),

        firstHost: firstHost === null
            ? "N/A"
            : numberToIP(firstHost),

        lastHost: lastHost === null
            ? "N/A"
            : numberToIP(lastHost),

        totalAddresses,

        usableHosts,

        cidrNotation: `${ip}/${cidr}`,

        binaryIP: ipToBinary(ip),

        binaryMask: ipToBinary(numberToIP(subnetMask))

    };

}


/* =========================================
   DISPLAY RESULTS
========================================= */

function displayResults(results) {

    subnetMaskOutput.textContent = results.subnetMask;

    networkAddressOutput.textContent = results.networkAddress;

    broadcastAddressOutput.textContent = results.broadcastAddress;

    firstHostOutput.textContent = results.firstHost;

    lastHostOutput.textContent = results.lastHost;

    totalHostsOutput.textContent =
        results.totalAddresses.toLocaleString("en-US");

    usableHostsOutput.textContent =
        results.usableHosts.toLocaleString("en-US");

    cidrNotationOutput.textContent = results.cidrNotation;

    binaryIPOutput.textContent = results.binaryIP;

    binaryMaskOutput.textContent = results.binaryMask;

}


/* =========================================
   CALCULATE BUTTON EVENT
========================================= */

subnetForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const ip = ipInput.value.trim();

    const cidr = Number(cidrInput.value);

    // Clear previous errors
    errorMessage.textContent = "";

    // Validate IP address
    if (!validateIP(ip)) {

        errorMessage.textContent =
            "Please enter a valid IPv4 address.";

        return;

    }

    // Validate CIDR
    if (
        cidrInput.value === "" ||
        !Number.isInteger(cidr) ||
        cidr < 0 ||
        cidr > 32
    ) {

        errorMessage.textContent =
            "Please select a valid CIDR prefix.";

        return;

    }

    // Calculate subnet
    const results = calculateSubnet(ip, cidr);

    // Display calculated results
    displayResults(results);

});


/* =========================================
   COPY RESULTS BUTTON
========================================= */

copyBtn.addEventListener("click", async function() {

    const results = {

        "IPv4 Address": ipInput.value,

        "Subnet Mask": subnetMaskOutput.textContent,

        "Network Address": networkAddressOutput.textContent,

        "Broadcast Address": broadcastAddressOutput.textContent,

        "First Host": firstHostOutput.textContent,

        "Last Host": lastHostOutput.textContent,

        "Total Addresses": totalHostsOutput.textContent,

        "Usable Hosts": usableHostsOutput.textContent,

        "CIDR Notation": cidrNotationOutput.textContent,

        "Binary IP": binaryIPOutput.textContent,

        "Binary Mask": binaryMaskOutput.textContent

    };

    const resultText = Object.entries(results)
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n");

    try {

        await navigator.clipboard.writeText(resultText);

        copyBtn.textContent = "Copied!";

        setTimeout(() => {

            copyBtn.textContent = "Copy Results";

        }, 2000);

    } catch (error) {

        errorMessage.textContent =
            "Unable to copy results. Please try again.";

    }

});


/* =========================================
   RESET BUTTON
========================================= */

resetBtn.addEventListener("click", function() {

    errorMessage.textContent = "";

    // Clear all calculated results
    const outputs = [

        subnetMaskOutput,
        networkAddressOutput,
        broadcastAddressOutput,
        firstHostOutput,
        lastHostOutput,
        totalHostsOutput,
        usableHostsOutput,
        cidrNotationOutput,
        binaryIPOutput,
        binaryMaskOutput

    ];

    outputs.forEach(output => {

        output.textContent = "-";

    });

    copyBtn.textContent = "Copy Results";

});


/* =========================================
   INITIAL CALCULATION
========================================= */

window.addEventListener("DOMContentLoaded", function() {

    subnetForm.requestSubmit();

});
