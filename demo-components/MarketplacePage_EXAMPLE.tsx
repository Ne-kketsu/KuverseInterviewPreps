/**
 * COMPLETE EXAMPLE: Marketplace Page
 *
 * This file shows how all three components work together in a real marketplace.
 * Use this to understand the full flow from wallet connection to NFT purchase.
 *
 * FLOW:
 * 1. User lands on marketplace
 * 2. Sees NFTs in grid (NFTCard components)
 * 3. Clicks "Connect Wallet" (WalletConnectModal)
 * 4. Clicks "Buy" on an NFT
 * 5. Sees transaction progress (TransactionStatusToast)
 * 6. Success! NFT is theirs
 */

import { useState, useEffect } from "react";
import { NFTCard } from "@/components/NFTCard";
import { WalletConnectModal } from "@/components/WalletConnectModal";
import {
  TransactionStatusToast,
  TransactionStatus,
} from "@/components/TransactionStatusToast";

// TypeScript interface for NFT data
interface NFT {
  id: string;
  name: string;
  image: string;
  price?: number;
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  collection: string;
  owner?: string;
}

export default function MarketplacePage() {
  // ==================== STATE MANAGEMENT ====================

  // Wallet state
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [walletType, setWalletType] = useState<string>("");
  const [showWalletModal, setShowWalletModal] = useState(false);

  // NFT data state
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Transaction state
  const [txStatus, setTxStatus] = useState<TransactionStatus | null>(null);
  const [txHash, setTxHash] = useState<string>("");
  const [currentNFT, setCurrentNFT] = useState<string>("");

  // ==================== DATA FETCHING ====================

  /**
   * Fetch NFTs when component mounts
   * In production, this would call your backend API
   */
  useEffect(() => {
    const fetchNFTs = async () => {
      setIsLoading(true);

      try {
        // In production: const response = await fetch('/api/nfts');
        // For demo, we'll use sample data

        const sampleNFTs: NFT[] = [
          {
            id: "1",
            name: "Cool Ape #123",
            image: "/nfts/ape-123.jpg",
            price: 2.5,
            rarity: "Legendary",
            collection: "Bored Apes",
          },
          {
            id: "2",
            name: "Cyber Punk #456",
            image: "/nfts/punk-456.jpg",
            price: 1.8,
            rarity: "Epic",
            collection: "Crypto Punks",
          },
          {
            id: "3",
            name: "Space Cat #789",
            image: "/nfts/cat-789.jpg",
            price: 0.5,
            rarity: "Rare",
            collection: "Space Cats",
          },
          {
            id: "4",
            name: "Dragon Knight #012",
            image: "/nfts/dragon-012.jpg",
            price: 5.0,
            rarity: "Legendary",
            collection: "Dragon Knights",
          },
        ];

        setNfts(sampleNFTs);
      } catch (error) {
        console.error("Failed to fetch NFTs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNFTs();
  }, []); // Empty dependency array = run once on mount

  // ==================== WALLET HANDLERS ====================

  /**
   * Handle wallet connection
   * Called when user successfully connects their wallet
   */
  const handleWalletConnect = (address: string, type: string) => {
    setWalletAddress(address);
    setWalletType(type);
    console.log(`Connected ${type} wallet:`, address);

    // Optional: Store in localStorage for persistence
    localStorage.setItem("walletAddress", address);
    localStorage.setItem("walletType", type);
  };

  /**
   * Handle wallet disconnection
   */
  const handleWalletDisconnect = () => {
    setWalletAddress("");
    setWalletType("");
    localStorage.removeItem("walletAddress");
    localStorage.removeItem("walletType");
  };

  /**
   * Check for existing wallet connection on mount
   */
  useEffect(() => {
    const savedAddress = localStorage.getItem("walletAddress");
    const savedType = localStorage.getItem("walletType");

    if (savedAddress && savedType) {
      setWalletAddress(savedAddress);
      setWalletType(savedType);
    }
  }, []);

  // ==================== NFT TRANSACTION HANDLERS ====================

  /**
   * Handle NFT purchase
   * This is the core transaction flow
   */
  const handleBuyNFT = async (nftId: string, price: number) => {
    // Step 1: Check if wallet is connected
    if (!walletAddress) {
      alert("Please connect your wallet first");
      setShowWalletModal(true);
      return;
    }

    // Step 2: Set transaction to pending
    setCurrentNFT(nftId);
    setTxStatus("pending");

    try {
      // Step 3: Initiate blockchain transaction
      // In production, this would use Web3 library (ethers.js, viem, etc.)

      console.log(`Buying NFT ${nftId} for ${price} ETH`);

      // Simulated transaction (replace with real Web3 code)
      const tx = await simulateBlockchainTransaction(nftId, price);
      setTxHash(tx.hash);

      // Step 4: Wait for blockchain confirmation
      await tx.wait();

      // Step 5: Transaction successful!
      setTxStatus("success");

      // Step 6: Update UI to reflect new ownership
      updateNFTOwnership(nftId, walletAddress);
    } catch (error: any) {
      // Step 7: Handle failure
      console.error("Transaction failed:", error);
      setTxStatus("failed");
    }
  };

  /**
   * Retry failed transaction
   */
  const handleRetryTransaction = () => {
    const nft = nfts.find((n) => n.id === currentNFT);
    if (nft && nft.price) {
      handleBuyNFT(currentNFT, nft.price);
    }
  };

  /**
   * Update NFT ownership after successful purchase
   */
  const updateNFTOwnership = (nftId: string, newOwner: string) => {
    setNfts((prevNfts) =>
      prevNfts.map((nft) =>
        nft.id === nftId
          ? { ...nft, owner: newOwner, price: undefined } // Remove from marketplace
          : nft
      )
    );
  };

  // ==================== HELPER FUNCTIONS ====================

  /**
   * Simulate blockchain transaction (for demo purposes)
   * In production, replace with real Web3 calls
   */
  const simulateBlockchainTransaction = async (
    nftId: string,
    price: number
  ) => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Simulate 10% chance of failure (for demo)
    if (Math.random() < 0.1) {
      throw new Error("Transaction rejected by network");
    }

    // Return mock transaction object
    return {
      hash: "0x" + Math.random().toString(16).substring(2),
      wait: async () => {
        // Simulate waiting for blockchain confirmation
        await new Promise((resolve) => setTimeout(resolve, 3000));
      },
    };
  };

  /**
   * Format wallet address for display
   * Example: 0x1234...5678
   */
  const formatAddress = (address: string) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // ==================== RENDER ====================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ==================== HEADER ==================== */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-gray-900">🎮 Kuverse</h1>
              <nav className="hidden md:flex gap-6">
                <a
                  href="/marketplace"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Marketplace
                </a>
                <a
                  href="/portfolio"
                  className="text-gray-700 hover:text-blue-600"
                >
                  My Portfolio
                </a>
                <a
                  href="/collections"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Collections
                </a>
              </nav>
            </div>

            {/* Wallet Connection */}
            <div>
              {walletAddress ? (
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium">
                    {formatAddress(walletAddress)}
                  </div>
                  <button
                    onClick={handleWalletDisconnect}
                    className="text-gray-500 hover:text-gray-700 text-sm"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowWalletModal(true)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="container mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Explore NFTs
          </h2>
          <p className="text-gray-600">
            Discover, collect, and trade unique digital assets
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
          </div>
        )}

        {/* NFT Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {nfts
              .filter((nft) => nft.price !== undefined) // Only show listed NFTs
              .map((nft) => (
                <NFTCard
                  key={nft.id}
                  {...nft}
                  onQuickBuy={() =>
                    nft.price && handleBuyNFT(nft.id, nft.price)
                  }
                />
              ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading &&
          nfts.filter((nft) => nft.price !== undefined).length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg mb-4">
                No NFTs available for sale at the moment
              </p>
              <button
                onClick={() => window.location.reload()}
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Refresh
              </button>
            </div>
          )}
      </main>

      {/* ==================== MODALS & TOASTS ==================== */}

      {/* Wallet Connection Modal */}
      <WalletConnectModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        onConnect={handleWalletConnect}
        requiredChainId={1} // Ethereum mainnet
      />

      {/* Transaction Status Toast */}
      {txStatus && (
        <TransactionStatusToast
          status={txStatus}
          txHash={txHash}
          onClose={() => {
            setTxStatus(null);
            setTxHash("");
            setCurrentNFT("");
          }}
          onRetry={txStatus === "failed" ? handleRetryTransaction : undefined}
          autoCloseDelay={5000}
        />
      )}
    </div>
  );
}

/**
 * KEY LEARNINGS FROM THIS FILE:
 *
 * 1. STATE MANAGEMENT
 *    - Multiple useState hooks for different concerns (wallet, NFTs, transactions)
 *    - State updates trigger re-renders automatically
 *
 * 2. USEEFFECT HOOKS
 *    - Fetch data on component mount
 *    - Check localStorage for existing wallet connection
 *    - Clean up timers and subscriptions
 *
 * 3. COMPONENT COMPOSITION
 *    - NFTCard handles display
 *    - WalletConnectModal handles wallet connection
 *    - TransactionStatusToast handles feedback
 *    - Parent (this file) orchestrates everything
 *
 * 4. PROPS FLOW
 *    - Data flows down from parent to children
 *    - Callbacks flow down to let children communicate up
 *    - Example: onQuickBuy prop on NFTCard
 *
 * 5. ERROR HANDLING
 *    - Try/catch for async operations
 *    - Failed state for transaction toast
 *    - User-friendly error messages
 *
 * 6. UX PATTERNS
 *    - Loading states (spinner)
 *    - Empty states (no NFTs message)
 *    - Optimistic updates (could be added)
 *    - Transaction feedback (toast)
 *
 * WHAT TO EXPLAIN IN MEETING:
 *
 * "This marketplace page demonstrates how all the components work together.
 * When a user wants to buy an NFT, we first check if they're connected,
 * then show pending status during the transaction, and finally success or
 * failure. The state management ensures the UI stays in sync with the
 * blockchain transaction lifecycle."
 */
