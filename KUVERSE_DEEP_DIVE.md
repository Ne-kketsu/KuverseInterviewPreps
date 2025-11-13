# Kuverse Frontend Deep Dive Guide

## For Your Upcoming Meeting with David

---

## Table of Contents

1. [React/Next.js Fundamentals](#reactnextjs-fundamentals)
2. [Key Components Analysis](#key-components-analysis)
3. [Implementation Examples](#implementation-examples)
4. [Architecture & Best Practices](#architecture--best-practices)
5. [Meeting Talking Points](#meeting-talking-points)

---

## React/Next.js Fundamentals

### What is React?

React is a JavaScript library for building user interfaces using **components** (reusable pieces of UI). Think of it like building with LEGO blocks - each block (component) can be used multiple times.

### What is Next.js?

Next.js is a framework built on top of React that adds:

- **Server-Side Rendering (SSR)**: Pages load faster for users
- **File-based routing**: `pages/marketplace.tsx` automatically becomes `/marketplace`
- **API routes**: Backend endpoints in the same project
- **Optimization**: Automatic image optimization, code splitting, etc.

### Core React Concepts You Need

#### 1. **Components** - The Building Blocks

```typescript
// A component is just a function that returns JSX (HTML-like syntax)
function NFTCard({ name, image, price }) {
  return (
    <div className="card">
      <img src={image} alt={name} />
      <h3>{name}</h3>
      <p>Price: {price} ETH</p>
    </div>
  );
}
```

#### 2. **Props** - Passing Data to Components

Props are like function parameters - they let you customize components:

```typescript
// Parent component passes data down
<NFTCard name="Cool Ape #123" image="/ape.jpg" price={2.5} />
```

#### 3. **State** - Managing Dynamic Data

State is data that can change over time (like a cart, wallet connection status, etc.):

```typescript
import { useState } from "react";

function WalletButton() {
  const [isConnected, setIsConnected] = useState(false);

  const handleConnect = () => {
    setIsConnected(true);
  };

  return (
    <button onClick={handleConnect}>
      {isConnected ? "Connected" : "Connect Wallet"}
    </button>
  );
}
```

#### 4. **useEffect** - Side Effects (API calls, subscriptions)

```typescript
import { useEffect, useState } from "react";

function NFTList() {
  const [nfts, setNfts] = useState([]);

  useEffect(() => {
    // This runs when component loads
    fetch("/api/nfts")
      .then((res) => res.json())
      .then((data) => setNfts(data));
  }, []); // Empty array = run once on mount

  return <div>{/* Display NFTs */}</div>;
}
```

---

## Key Components Analysis

Based on your notes, here are the **7 critical components** you need to understand:

### 1. **NFTCard** ⭐ MOST IMPORTANT

**Why it matters**: This is the atomic UI element shown everywhere (marketplace, portfolio, search results)

**Key requirements**:

- Display NFT image with proper aspect ratio
- Show rarity badge (Common, Rare, Epic, Legendary)
- Quick actions (View, Buy, Sell)
- Loading states
- Error handling for missing images

### 2. **WalletConnectModal** ⭐ CRITICAL FOR DEMO

**Why it matters**: No wallet = no transactions = no marketplace

**Key requirements**:

- Support MetaMask, WalletConnect, Coinbase Wallet
- Handle mobile deep-linking (opens wallet app on phone)
- Network switching (Ethereum, Polygon, etc.)
- Error states (wrong network, rejected connection)

### 3. **TransactionStatusToast** ⭐ HIGH PRIORITY

**Why it matters**: Users need feedback during blockchain transactions (which take 10-60 seconds)

**Key requirements**:

- Three states: Pending, Success, Failed
- Show transaction hash link to blockchain explorer
- Auto-dismiss on success
- Retry button on failure

### 4. **PortfolioGrid**

**Why it matters**: Users with 100+ NFTs need fast, smooth scrolling

**Key requirements**:

- Virtualization (only render visible items)
- Lazy loading images
- Responsive grid (4 columns desktop, 2 mobile)
- Infinite scroll or pagination

### 5. **ListingModal**

**Why it matters**: This is how users sell NFTs - must be intuitive

**Key requirements**:

- Price input validation
- Duration selector (7 days, 30 days, etc.)
- Fee calculation preview
- Transaction confirmation flow

### 6. **RarityGauge & AttributeBadge**

**Why it matters**: Drives engagement and helps users assess value

**Requirements**:

- Visual rarity indicator (color-coded, percentage)
- Attribute tags (e.g., "Blue Eyes", "Gold Crown")
- Rarity score calculation

### 7. **Filters & Sort**

**Why it matters**: Users need to find specific NFTs quickly

**Requirements**:

- Filter by: Price range, Rarity, Attributes, Listed status
- Sort by: Price (low/high), Recently listed, Rarity
- Reset filters button
- URL persistence (shareable filtered views)

---

## Implementation Examples

### Example 1: NFTCard Component (Production-Ready)

This is the most important component - I'll show you a complete, professional implementation.

```typescript
// components/NFTCard.tsx
import React, { useState } from "react";
import Image from "next/image"; // Next.js optimized images
import Link from "next/link";

// TypeScript interface defines the data structure
interface NFTCardProps {
  id: string;
  name: string;
  image: string;
  price?: number; // Optional - might not be listed
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  collection: string;
  onQuickBuy?: () => void;
  onQuickList?: () => void;
}

export const NFTCard: React.FC<NFTCardProps> = ({
  id,
  name,
  image,
  price,
  rarity,
  collection,
  onQuickBuy,
  onQuickList,
}) => {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Rarity colors mapping
  const rarityColors = {
    Common: "bg-gray-400",
    Rare: "bg-blue-500",
    Epic: "bg-purple-600",
    Legendary: "bg-yellow-500",
  };

  return (
    <div
      className="relative bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Rarity Badge */}
      <div
        className={`absolute top-2 right-2 ${rarityColors[rarity]} text-white px-3 py-1 rounded-full text-xs font-bold z-10`}
      >
        {rarity}
      </div>

      {/* NFT Image */}
      <Link href={`/nft/${id}`}>
        <div className="relative aspect-square bg-gray-100 cursor-pointer">
          {!imageError ? (
            <Image
              src={image}
              alt={name}
              fill
              className="object-cover"
              onError={() => setImageError(true)}
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-200">
              <span className="text-gray-400">Image not available</span>
            </div>
          )}
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-4">
        <p className="text-xs text-gray-500 mb-1">{collection}</p>
        <h3 className="font-semibold text-lg mb-2 truncate">{name}</h3>

        {/* Price */}
        {price !== undefined ? (
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-600 text-sm">Price</span>
            <span className="font-bold text-lg">Ξ {price}</span>
          </div>
        ) : (
          <div className="text-gray-400 text-sm mb-3">Not listed</div>
        )}

        {/* Quick Actions - Show on Hover */}
        {isHovered && (
          <div className="flex gap-2 mt-2 animate-fadeIn">
            {price !== undefined && onQuickBuy && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onQuickBuy();
                }}
                className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Quick Buy
              </button>
            )}
            {!price && onQuickList && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onQuickList();
                }}
                className="flex-1 bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
              >
                List for Sale
              </button>
            )}
            <Link
              href={`/nft/${id}`}
              className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition-colors text-sm font-medium text-center"
            >
              View Details
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
```

**CSS for animations (add to `globals.css`):**

```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.2s ease-out;
}
```

**How to use it:**

```typescript
// pages/marketplace.tsx
import { NFTCard } from "@/components/NFTCard";

export default function Marketplace() {
  const nfts = [
    {
      id: "1",
      name: "Cool Ape #123",
      image: "/nfts/ape-123.jpg",
      price: 2.5,
      rarity: "Legendary",
      collection: "Bored Apes",
    },
    // ... more NFTs
  ];

  const handleQuickBuy = (id: string) => {
    // Open buy modal or initiate transaction
    console.log("Quick buying NFT:", id);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {nfts.map((nft) => (
        <NFTCard
          key={nft.id}
          {...nft}
          onQuickBuy={() => handleQuickBuy(nft.id)}
        />
      ))}
    </div>
  );
}
```

---

### Example 2: WalletConnectModal Component

This component handles wallet connections - critical for any Web3 app.

```typescript
// components/WalletConnectModal.tsx
import React, { useState } from "react";
import { useConnect, useAccount, useNetwork, useSwitchNetwork } from "wagmi";
import { MetaMaskConnector } from "wagmi/connectors/metaMask";
import { WalletConnectConnector } from "wagmi/connectors/walletConnect";
import { CoinbaseWalletConnector } from "wagmi/connectors/coinbaseWallet";

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredChainId?: number; // e.g., 1 for Ethereum, 137 for Polygon
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({
  isOpen,
  onClose,
  requiredChainId = 1, // Default to Ethereum mainnet
}) => {
  const [error, setError] = useState<string>("");
  const { connect, connectors, isLoading, pendingConnector } = useConnect();
  const { address, isConnected } = useAccount();
  const { chain } = useNetwork();
  const { switchNetwork } = useSwitchNetwork();

  // Don't render if modal is closed
  if (!isOpen) return null;

  const handleConnect = async (connector: any) => {
    try {
      setError("");
      await connect({ connector });

      // Check if we're on the correct network
      if (chain?.id !== requiredChainId) {
        switchNetwork?.(requiredChainId);
      }

      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
    }
  };

  // Wallet options with icons
  const walletOptions = [
    {
      name: "MetaMask",
      icon: "🦊",
      connector: new MetaMaskConnector(),
      description: "Connect using MetaMask browser extension",
    },
    {
      name: "WalletConnect",
      icon: "📱",
      connector: new WalletConnectConnector({
        options: {
          projectId: "YOUR_PROJECT_ID", // Get from WalletConnect Cloud
          qrcode: true,
        },
      }),
      description: "Scan QR code with your mobile wallet",
    },
    {
      name: "Coinbase Wallet",
      icon: "🔵",
      connector: new CoinbaseWalletConnector({
        options: {
          appName: "Kuverse",
        },
      }),
      description: "Connect using Coinbase Wallet",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Connect Wallet</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Wallet Options */}
        <div className="space-y-3">
          {walletOptions.map((wallet) => (
            <button
              key={wallet.name}
              onClick={() => handleConnect(wallet.connector)}
              disabled={isLoading}
              className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-4xl">{wallet.icon}</span>
              <div className="flex-1 text-left">
                <div className="font-semibold text-lg">{wallet.name}</div>
                <div className="text-sm text-gray-500">
                  {wallet.description}
                </div>
              </div>
              {isLoading && pendingConnector?.id === wallet.connector.id && (
                <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600">
            🔒 By connecting your wallet, you agree to our Terms of Service. We
            never store your private keys.
          </p>
        </div>
      </div>
    </div>
  );
};
```

**How to use it:**

```typescript
// pages/marketplace.tsx
import { useState } from "react";
import { WalletConnectModal } from "@/components/WalletConnectModal";

export default function Marketplace() {
  const [showWalletModal, setShowWalletModal] = useState(false);

  return (
    <div>
      <button onClick={() => setShowWalletModal(true)}>Connect Wallet</button>

      <WalletConnectModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        requiredChainId={1} // Ethereum mainnet
      />
    </div>
  );
}
```

---

### Example 3: TransactionStatusToast Component

Shows real-time transaction status - essential for UX during blockchain operations.

```typescript
// components/TransactionStatusToast.tsx
import React, { useEffect } from "react";

export type TransactionStatus = "pending" | "success" | "failed";

interface TransactionStatusToastProps {
  status: TransactionStatus;
  txHash?: string;
  message?: string;
  onClose: () => void;
  onRetry?: () => void;
  autoCloseDelay?: number; // milliseconds
}

export const TransactionStatusToast: React.FC<TransactionStatusToastProps> = ({
  status,
  txHash,
  message,
  onClose,
  onRetry,
  autoCloseDelay = 5000,
}) => {
  // Auto-close on success
  useEffect(() => {
    if (status === "success" && autoCloseDelay > 0) {
      const timer = setTimeout(onClose, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [status, autoCloseDelay, onClose]);

  const statusConfig = {
    pending: {
      icon: "⏳",
      color: "bg-blue-500",
      title: "Transaction Pending",
      defaultMessage: "Please confirm in your wallet...",
    },
    success: {
      icon: "✅",
      color: "bg-green-500",
      title: "Transaction Successful",
      defaultMessage: "Your transaction was confirmed!",
    },
    failed: {
      icon: "❌",
      color: "bg-red-500",
      title: "Transaction Failed",
      defaultMessage: "Something went wrong. Please try again.",
    },
  };

  const config = statusConfig[status];
  const explorerUrl = txHash ? `https://etherscan.io/tx/${txHash}` : null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slideIn">
      <div className="bg-white rounded-lg shadow-2xl border-l-4 border-gray-200 max-w-md overflow-hidden">
        {/* Colored top bar */}
        <div className={`h-1 ${config.color}`} />

        <div className="p-4">
          {/* Header */}
          <div className="flex items-start gap-3 mb-2">
            <span className="text-3xl">{config.icon}</span>
            <div className="flex-1">
              <h3 className="font-bold text-lg">{config.title}</h3>
              <p className="text-gray-600 text-sm">
                {message || config.defaultMessage}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl"
            >
              ×
            </button>
          </div>

          {/* Transaction Hash Link */}
          {explorerUrl && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 text-sm underline block mb-2"
            >
              View on Etherscan →
            </a>
          )}

          {/* Retry Button for Failed Transactions */}
          {status === "failed" && onRetry && (
            <button
              onClick={onRetry}
              className="w-full mt-3 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Retry Transaction
            </button>
          )}

          {/* Loading Spinner for Pending */}
          {status === "pending" && (
            <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
              <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
              <span>Waiting for confirmation...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
```

**CSS for slide-in animation:**

```css
@keyframes slideIn {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.animate-slideIn {
  animation: slideIn 0.3s ease-out;
}
```

**How to use it:**

```typescript
// Example usage in a buy NFT flow
import { useState } from "react";
import {
  TransactionStatusToast,
  TransactionStatus,
} from "@/components/TransactionStatusToast";

export default function NFTDetailPage() {
  const [txStatus, setTxStatus] = useState<TransactionStatus | null>(null);
  const [txHash, setTxHash] = useState<string>("");

  const handleBuyNFT = async () => {
    try {
      setTxStatus("pending");

      // Simulate blockchain transaction
      const tx = await buyNFTTransaction(); // Your Web3 logic
      setTxHash(tx.hash);

      await tx.wait(); // Wait for confirmation
      setTxStatus("success");
    } catch (error) {
      setTxStatus("failed");
    }
  };

  return (
    <div>
      <button onClick={handleBuyNFT}>Buy NFT</button>

      {txStatus && (
        <TransactionStatusToast
          status={txStatus}
          txHash={txHash}
          onClose={() => setTxStatus(null)}
          onRetry={txStatus === "failed" ? handleBuyNFT : undefined}
        />
      )}
    </div>
  );
}
```

---

### Example 4: PortfolioGrid with Virtualization

For users with 100+ NFTs, you need virtualization to maintain performance.

```typescript
// components/PortfolioGrid.tsx
import React, { useEffect, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { NFTCard } from "./NFTCard";

interface NFT {
  id: string;
  name: string;
  image: string;
  price?: number;
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  collection: string;
}

interface PortfolioGridProps {
  walletAddress: string;
}

export const PortfolioGrid: React.FC<PortfolioGridProps> = ({
  walletAddress,
}) => {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const parentRef = React.useRef<HTMLDivElement>(null);

  // Fetch user's NFTs
  useEffect(() => {
    const fetchNFTs = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/portfolio/${walletAddress}`);
        const data = await response.json();
        setNfts(data.nfts);
      } catch (error) {
        console.error("Failed to fetch NFTs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (walletAddress) {
      fetchNFTs();
    }
  }, [walletAddress]);

  // Configure virtualization
  const columnCount = 4; // 4 columns on desktop
  const rowCount = Math.ceil(nfts.length / columnCount);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 400, // Estimated row height in pixels
    overscan: 2, // Render 2 extra rows for smooth scrolling
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (nfts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No NFTs found in this wallet</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Collection ({nfts.length})</h2>
        {/* Add filters, sort, etc. */}
      </div>

      {/* Virtualized Grid */}
      <div
        ref={parentRef}
        className="h-[800px] overflow-auto"
        style={{ contain: "strict" }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: "100%",
            position: "relative",
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const startIndex = virtualRow.index * columnCount;
            const rowNFTs = nfts.slice(startIndex, startIndex + columnCount);

            return (
              <div
                key={virtualRow.key}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div className="grid grid-cols-4 gap-6 p-6">
                  {rowNFTs.map((nft) => (
                    <NFTCard key={nft.id} {...nft} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
```

**Installation needed:**

```bash
npm install @tanstack/react-virtual
```

---

## Architecture & Best Practices

### Project Structure

```
kuverse-frontend/
├── components/
│   ├── NFTCard.tsx
│   ├── WalletConnectModal.tsx
│   ├── TransactionStatusToast.tsx
│   ├── PortfolioGrid.tsx
│   └── shared/
│       ├── Button.tsx
│       └── Modal.tsx
├── pages/
│   ├── index.tsx (Homepage)
│   ├── marketplace.tsx
│   ├── portfolio/[address].tsx
│   └── nft/[id].tsx
├── hooks/ (Custom React hooks)
│   ├── useWallet.ts
│   ├── useNFTContract.ts
│   └── useTransactions.ts
├── lib/
│   ├── web3.ts (Web3 configuration)
│   └── api.ts (API helpers)
├── styles/
│   └── globals.css
└── public/
    └── images/
```

### State Management Strategy

**For Kuverse, I recommend:**

1. **Zustand** for global state (wallet, user data)
2. **React Query** for server data (NFTs, listings)
3. **Local state** for UI (modals, forms)

```typescript
// stores/walletStore.ts
import create from "zustand";

interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId: number | null;
  connect: (address: string) => void;
  disconnect: () => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  address: null,
  isConnected: false,
  chainId: null,
  connect: (address) => set({ address, isConnected: true }),
  disconnect: () => set({ address: null, isConnected: false }),
}));
```

### Performance Optimizations

1. **Image Optimization**: Use Next.js `Image` component
2. **Code Splitting**: Dynamic imports for heavy components
3. **Memoization**: Use `React.memo` for expensive renders
4. **Virtualization**: For long lists (as shown above)
5. **Lazy Loading**: Load images as they enter viewport

```typescript
// Lazy load heavy components
import dynamic from "next/dynamic";

const ListingModal = dynamic(() => import("@/components/ListingModal"), {
  loading: () => <div>Loading...</div>,
});
```

---

## Meeting Talking Points

### Questions to Ask David

1. **Tech Stack Confirmation**

   - "Are we using Next.js 13+ with App Router or Pages Router?"
   - "TypeScript is standard, correct?"
   - "What's our CSS approach? Tailwind, styled-components, or CSS modules?"

2. **Web3 Integration**

   - "Which blockchain(s) are we supporting? Ethereum, Polygon, or multi-chain?"
   - "Are we using wagmi + viem, or a different Web3 library?"
   - "Do we have smart contract ABIs and addresses ready?"

3. **API & Backend**

   - "Are NFT metadata and listings served via our backend API or directly from blockchain?"
   - "Do we have endpoints documented? Can I see the API schema?"
   - "How do we handle IPFS images? Direct links or gateway?"

4. **Design & UX**

   - "Do we have Figma designs I can reference?"
   - "What's the mobile vs desktop traffic split?"
   - "Any existing design system or component library?"

5. **Timeline & Priorities**
   - "Is the 30-day timeline firm, or do we have flexibility?"
   - "What's the #1 must-have feature for launch?"
   - "Who will be doing QA and testing?"

### Demonstrating Your Value

**Opening Statement:**

> "I've reviewed the 30-day plan, and I'm confident I can deliver the core marketplace and portfolio features on time. I have experience building NFT marketplace frontends at Ownplay.inc, specifically with wallet integration, transaction flows, and optimizing for large collections. I'd like to start with the NFT card component and wallet connection, as those are foundational for everything else."

**Show Technical Depth:**

- Mention virtualization for performance
- Discuss transaction UX (pending states, error handling)
- Talk about mobile wallet deep-linking
- Reference Web3 best practices (network switching, gas estimation)

**Ask Smart Questions:**

- "How are we handling failed transactions? Do we want automatic retries or manual?"
- "For the rarity gauge, do we calculate rarity on-chain or off-chain?"
- "Should we implement optimistic UI updates for better perceived performance?"

---

## Quick Reference Cheat Sheet

### Essential React Hooks

```typescript
useState; // Manage component state
useEffect; // Side effects (API calls, subscriptions)
useRef; // Access DOM elements, persist values
useMemo; // Cache expensive calculations
useCallback; // Cache function references
```

### Common Patterns

**Fetching Data:**

```typescript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  fetch("/api/data")
    .then((res) => res.json())
    .then(setData)
    .finally(() => setLoading(false));
}, []);
```

**Conditional Rendering:**

```typescript
{
  isLoading && <Spinner />;
}
{
  error && <ErrorMessage />;
}
{
  data && <Content data={data} />;
}
```

**Lists:**

```typescript
{
  items.map((item) => <ItemCard key={item.id} {...item} />);
}
```

---

## Key Takeaways for Your Meeting

1. **NFTCard is the atomic unit** - Get this right, everything else follows
2. **Wallet UX is critical** - Users won't buy without smooth wallet connection
3. **Transaction feedback is mandatory** - Blockchain is slow, users need reassurance
4. **Performance matters** - Virtualize grids, lazy load images, optimize everything
5. **Mobile-first** - Web3 users are increasingly on mobile
6. **Error states everywhere** - Blockchain fails often, plan for it

**Your competitive advantage**: You understand both the frontend AND the Web3 UX patterns that make marketplace successful.

---

Good luck with your meeting! 🚀
