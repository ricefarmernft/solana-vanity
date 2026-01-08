process.noDeprecation = true;
import { Keypair } from "@solana/web3.js";
import fs from "fs";
import bs58 from "bs58";

//  CONFIGURATION
const OUTPUT_BASENAME = "solana-vanity-wallet"; // Rename base for output files
const OUTPUT_EXTENSION = ".txt"; // Output file extension

const TARGET_TEXT = "test"; // Text to match in the address
const MATCH_MODE = "suffix"; // "prefix" or "suffix"
const CASE_SENSITIVE = false; // true = case-sensitive, false = case-insensitive
const MAX_ATTEMPTS = 50_000_000; // Max tries before stopping

// VALIDATION
if (!["prefix", "suffix"].includes(MATCH_MODE)) {
  throw new Error('MATCH_MODE must be either "prefix" or "suffix"');
}

let attempts = 0;

console.log(
  `🔍 Searching for a Solana vanity address with ${MATCH_MODE} "${TARGET_TEXT}" (${
    CASE_SENSITIVE ? "case-sensitive" : "case-insensitive"
  })...`
);

while (attempts < MAX_ATTEMPTS) {
  attempts++;

  // Generate a new random Solana wallet
  const keypair = Keypair.generate();
  const publicKey = keypair.publicKey.toBase58();
  const secretKeyUint8Array = keypair.secretKey;

  const keyToCheck = CASE_SENSITIVE ? publicKey : publicKey.toLowerCase();
  const targetToCheck = CASE_SENSITIVE
    ? TARGET_TEXT
    : TARGET_TEXT.toLowerCase();

  const isMatch =
    MATCH_MODE === "prefix"
      ? keyToCheck.startsWith(targetToCheck)
      : keyToCheck.endsWith(targetToCheck);

  if (isMatch) {
    console.log("\n✅ Found a matching Solana vanity address!");
    console.log(`📌 Public Key: ${publicKey}`);
    console.log(
      `🔑 Private Key (Uint8Array): [${secretKeyUint8Array.join(",")}]`
    );
    console.log(`🔑 Private Key (Base58): ${bs58.encode(secretKeyUint8Array)}`);
    console.log(
      `🔑 Private Key (Base64): ${Buffer.from(secretKeyUint8Array).toString(
        "base64"
      )}`
    );
    console.log(
      `🔑 Private Key (Hex): ${Buffer.from(secretKeyUint8Array).toString(
        "hex"
      )}`
    );
    console.log(`🔁 Attempts: ${attempts}`);

    // Save the keys to a file
    saveWalletToFile(publicKey, secretKeyUint8Array);
    break;
  }

  // Show progress every 100,000 attempts
  if (attempts % 100_000 === 0) {
    console.log(`🔄 Attempts: ${attempts}, Latest Address: ${publicKey}`);
  }
}

// If no match is found
if (attempts >= MAX_ATTEMPTS) {
  console.log("\n❌ Stopped after max attempts without finding a match.");
}

// Function to save the wallet details to a file
function getUniqueFilename(baseName, extension) {
  let filename = `${baseName}${extension}`;
  let counter = 1;

  while (fs.existsSync(filename)) {
    filename = `${baseName}${counter}${extension}`;
    counter++;
  }

  return filename;
}

function saveWalletToFile(publicKey, secretKeyUint8Array) {
  const privateKeyBase58 = bs58.encode(secretKeyUint8Array);
  const privateKeyBase64 = Buffer.from(secretKeyUint8Array).toString("base64");
  const privateKeyHex = Buffer.from(secretKeyUint8Array).toString("hex");
  const privateKeyUint8ArrayFormat = `[${secretKeyUint8Array.join(",")}]`; // Comma-separated for Phantom import

  const walletData = `
🔑 Solana Private Key Formats

📌 Public Key: 
${publicKey}

📌 Private Key (Uint8Array - Phantom Import): 
${privateKeyUint8ArrayFormat}

📌 Private Key (Base58 - Solana CLI & Phantom Compatible): 
${privateKeyBase58}

📌 Private Key (Base64): 
${privateKeyBase64}

📌 Private Key (Hex): 
${privateKeyHex}
`;
  const filename = getUniqueFilename(OUTPUT_BASENAME, OUTPUT_EXTENSION);
  fs.writeFileSync(filename, walletData);
  console.log(`\n💾 Wallet saved to ${filename}`);
}
