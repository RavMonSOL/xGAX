import { Connection, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction } from "https://esm.sh/@solana/web3.js@1.98.0";

const RECEIVER = new PublicKey("5YvmnB26p4iq2N1ZQ3cDXqF6n4nUd1ZnzkbU35q7ypRb");
const RPC = "https://api.mainnet-beta.solana.com";
const connection = new Connection(RPC, "confirmed");

const walletSelect = document.getElementById("walletSelect");
const connectBtn = document.getElementById("connectBtn");
const presaleBtn = document.getElementById("presaleBtn");
const amountInput = document.getElementById("amountInput");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");
const walletAddressEl = document.getElementById("walletAddress");

let wallet = null;
let walletAddress = null;

function showStatus(message, type = "") {
  statusEl.hidden = false;
  statusEl.className = `status ${type}`.trim();
  statusEl.textContent = message;
}

function showResult(signature) {
  resultEl.hidden = false;
  resultEl.innerHTML = `
    <div><strong>Transaction sent successfully.</strong></div>
    <div>Hash: <code>${signature}</code></div>
    <div><a href="https://solscan.io/tx/${signature}" target="_blank" rel="noreferrer noopener">View on Solscan</a></div>
  `;
}

function pickWalletProvider(choice) {
  if (choice === "phantom") {
    return window.phantom?.solana ?? (window.solana?.isPhantom ? window.solana : null);
  }

  if (choice === "solflare") {
    return window.solflare ?? (window.solana?.isSolflare ? window.solana : null);
  }

  // other wallet fallback
  if (window.backpack?.solana) return window.backpack.solana;
  if (window.solana && typeof window.solana.connect === "function") return window.solana;
  return null;
}

connectBtn.addEventListener("click", async () => {
  try {
    const choice = walletSelect.value;
    wallet = pickWalletProvider(choice);

    if (!wallet) {
      showStatus(`Could not detect ${choice} wallet extension. Please install or switch wallet option.`, "error");
      return;
    }

    connectBtn.disabled = true;
    showStatus("Connecting wallet...");

    const response = await wallet.connect();
    walletAddress = response.publicKey?.toString?.() || wallet.publicKey?.toString?.();

    if (!walletAddress) {
      throw new Error("Unable to read wallet public key after connection.");
    }

    walletAddressEl.hidden = false;
    walletAddressEl.textContent = `Connected wallet: ${walletAddress}`;
    presaleBtn.disabled = false;
    showStatus("Wallet connected. You can now contribute to the presale.", "success");
  } catch (error) {
    console.error(error);
    showStatus(error?.message || "Failed to connect wallet.", "error");
  } finally {
    connectBtn.disabled = false;
  }
});

presaleBtn.addEventListener("click", async () => {
  resultEl.hidden = true;

  if (!wallet || !walletAddress) {
    showStatus("Please connect a wallet first.", "error");
    return;
  }

  const amount = Number(amountInput.value);
  if (!Number.isFinite(amount) || amount < 1) {
    showStatus("Minimum contribution is 1 SOL.", "error");
    return;
  }

  try {
    presaleBtn.disabled = true;
    showStatus("Preparing transaction...");

    const fromPubKey = new PublicKey(walletAddress);
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("finalized");

    const transaction = new Transaction({
      feePayer: fromPubKey,
      recentBlockhash: blockhash,
    }).add(
      SystemProgram.transfer({
        fromPubkey: fromPubKey,
        toPubkey: RECEIVER,
        lamports: Math.round(amount * LAMPORTS_PER_SOL),
      })
    );

    showStatus("Please approve the transaction in your wallet...");

    let signature;
    if (typeof wallet.signAndSendTransaction === "function") {
      const txResponse = await wallet.signAndSendTransaction(transaction);
      signature = txResponse.signature;
    } else {
      const signedTx = await wallet.signTransaction(transaction);
      signature = await connection.sendRawTransaction(signedTx.serialize());
    }

    await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, "confirmed");

    showStatus("Contribution successful!", "success");
    showResult(signature);
  } catch (error) {
    console.error(error);
    showStatus(error?.message || "Transaction failed. Please try again.", "error");
  } finally {
    presaleBtn.disabled = false;
  }
});
