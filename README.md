# Solana Token Presale Webpage

Simple client-side presale webpage that connects a Solana wallet (Phantom, Solflare, or compatible provider) and sends **1 SOL or more** to:

`5YvmnB26p4iq2N1ZQ3cDXqF6n4nUd1ZnzkbU35q7ypRb`

After a successful transaction, the page displays:
- Transaction hash
- Solscan transaction link

## Files
- `index.html` – UI and layout
- `app.js` – wallet connection + transaction logic using `@solana/web3.js`

## How to use

### 1) Run locally
Because the app uses ES module imports in the browser, serve it with a local HTTP server (do not open `index.html` directly via `file://`).

#### Option A: Python (recommended)
```bash
python -m http.server 4173
```
Then open:
- `http://localhost:4173`

#### Option B: Node `serve`
```bash
npx serve -l 4173 .
```
Then open:
- `http://localhost:4173`

### 2) Connect wallet
1. Select your wallet in the dropdown.
2. Click **Connect Wallet**.
3. Approve the connection prompt in the wallet extension.

### 3) Submit presale contribution
1. Enter amount in SOL (minimum is `1`).
2. Click **Send to Presale**.
3. Approve the transaction in your wallet.
4. Wait for confirmation.

On success, the page will show the tx hash and a Solscan URL.

## Host it publicly with ngrok (Windows Terminal)

These steps expose your local server to the internet via an HTTPS URL.

### Prerequisites
- Windows Terminal
- Python or Node installed
- ngrok account + auth token
- Wallet extension installed in your browser

### 1) Start local web server (Terminal tab #1)
From project folder:
```powershell
cd C:\path\to\xGAX
python -m http.server 4173
```

### 2) Configure ngrok auth token (one-time)
In another terminal:
```powershell
ngrok config add-authtoken <YOUR_NGROK_AUTH_TOKEN>
```

### 3) Expose port 4173 with ngrok (Terminal tab #2)
```powershell
ngrok http 4173
```

ngrok will print a forwarding URL like:
`https://abcd-1234.ngrok-free.app`

Open that HTTPS URL in your browser to access the presale page remotely.

### 4) Keep both processes running
- Tab #1: local HTTP server
- Tab #2: ngrok tunnel

If either stops, the public URL will stop working.

## Notes
- Default RPC endpoint is Solana mainnet-beta public RPC.
- Transaction fees are paid by the connected wallet.
- Always verify the destination address before making transfers.
