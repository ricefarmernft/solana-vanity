# Solana Vanity Address Generator

A fast, minimal Node.js script for generating **Solana vanity wallet addresses** by brute-force keypair generation.

This tool repeatedly generates Solana keypairs until the public address matches a desired prefix or suffix, case-insensitive by default, then exports the wallet in multiple private key formats for easy import into Solana tooling and wallets. Suffix matching is recommended for predictable performance. Works best with <5 characters.

---

## Features

- Generate Solana vanity addresses (prefix or suffix)
- Case-insensitive or case-sensitive matching (configurable)
- Progress logging for long runs
- Exports private keys in multiple formats:
  - Uint8Array (Phantom import)
  - Base58 (Solana CLI / Phantom)
  - Base64
  - Hex
- Automatically saves results to disk
- Auto-incremented output files to prevent overwriting wallets

---

## Example

Searching for an address ending in `rice`:

---

## Installation

```bash
git clone https://github.com/ricefarmernft/solana-vanity
cd solana-vanity
npm install
```

---

## Usage

Edit the target settings in vanity.js:

```bash
const OUTPUT_BASENAME = "solana-vanity-wallet"; // Base name output files
const TARGET_TEXT = "rice";                     // Text to match in the address
const MATCH_MODE = "suffix";                    // "suffix" (recommended) or "prefix"
const CASE_SENSITIVE = false;                   // false = case-insensitive, true = exact case
const MAX_ATTEMPTS = 50_000_000;                // Max tries before stopping
```

Run the script:

```bash
node vanity.js
```

When a match is found, wallet details are saved to:

```bash
solana-vanity-wallet.txt
solana-vanity-wallet1.txt
solana-vanity-wallet2.txt
```

---

## Case Sensitivity

By default, matching is case-insensitive. When disabled, both the generated address and target text are normalized before comparison.

Enable case-sensitive matching only if you require an exact Base58 character match.

## Performance Notes

- Suffix matching is significantly faster and more predictable than prefix matching
- Prefix matching may take exponentially longer due to Base58 encoding bias
- Runtime increases ~58× for each additional character
- Long vanity strings can require millions to billions of attempts
