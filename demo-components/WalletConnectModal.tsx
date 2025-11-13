/**
 * WalletConnectModal Component - Handles wallet connection
 *
 * This is CRITICAL for any Web3 app. Without wallet connection, users can't:
 * - Buy NFTs
 * - List NFTs
 * - View their portfolio
 * - Make any blockchain transactions
 *
 * Supports:
 * - MetaMask (browser extension)
 * - WalletConnect (mobile wallets via QR code)
 * - Coinbase Wallet
 * - Network switching
 * - Error handling
 */

import React, { useState } from "react";

// In a real app, you'd use wagmi hooks:
// import { useConnect, useAccount, useNetwork, useSwitchNetwork } from 'wagmi';
// But this example shows the core logic without dependencies

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (address: string, walletType: string) => void;
  requiredChainId?: number; // 1 = Ethereum, 137 = Polygon
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({
  isOpen,
  onClose,
  onConnect,
  requiredChainId = 1,
}) => {
  const [error, setError] = useState<string>("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectingWallet, setConnectingWallet] = useState<string>("");

  // Don't render if modal is closed
  if (!isOpen) return null;

  /**
   * Connect to MetaMask
   * This is the most common wallet for desktop users
   */
  const connectMetaMask = async () => {
    setIsConnecting(true);
    setConnectingWallet("MetaMask");
    setError("");

    try {
      // Check if MetaMask is installed
      if (typeof window.ethereum === "undefined") {
        throw new Error(
          "MetaMask is not installed. Please install it from metamask.io"
        );
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      // Get current chain ID
      const chainId = await window.ethereum.request({
        method: "eth_chainId",
      });

      // Convert hex chain ID to decimal
      const currentChainId = parseInt(chainId, 16);

      // Check if we're on the correct network
      if (currentChainId !== requiredChainId) {
        // Try to switch network
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: `0x${requiredChainId.toString(16)}` }],
          });
        } catch (switchError: any) {
          // This error code means the chain hasn't been added to MetaMask
          if (switchError.code === 4902) {
            throw new Error("Please add the required network to MetaMask");
          }
          throw switchError;
        }
      }

      // Success! Call the onConnect callback
      onConnect(accounts[0], "MetaMask");
      onClose();
    } catch (err: any) {
      console.error("MetaMask connection error:", err);
      setError(err.message || "Failed to connect to MetaMask");
    } finally {
      setIsConnecting(false);
      setConnectingWallet("");
    }
  };

  /**
   * Connect via WalletConnect
   * This shows a QR code that users scan with mobile wallets
   */
  const connectWalletConnect = async () => {
    setIsConnecting(true);
    setConnectingWallet("WalletConnect");
    setError("");

    try {
      // In a real app, you'd use WalletConnect SDK:
      // const provider = await WalletConnectProvider.init({...})
      // await provider.connect()

      // For this demo, we'll simulate the process
      alert(
        "In production, this would show a QR code to scan with your mobile wallet"
      );

      // Simulated success
      // onConnect('0x...', 'WalletConnect');
      // onClose();
    } catch (err: any) {
      setError(err.message || "Failed to connect via WalletConnect");
    } finally {
      setIsConnecting(false);
      setConnectingWallet("");
    }
  };

  /**
   * Connect to Coinbase Wallet
   */
  const connectCoinbase = async () => {
    setIsConnecting(true);
    setConnectingWallet("Coinbase");
    setError("");

    try {
      // Check if Coinbase Wallet is installed
      if (typeof window.coinbaseWallet === "undefined") {
        throw new Error("Coinbase Wallet is not installed");
      }

      // Similar flow to MetaMask
      alert("Coinbase Wallet connection would happen here");
    } catch (err: any) {
      setError(err.message || "Failed to connect to Coinbase Wallet");
    } finally {
      setIsConnecting(false);
      setConnectingWallet("");
    }
  };

  // Wallet options configuration
  const walletOptions = [
    {
      name: "MetaMask",
      icon: "🦊",
      description: "Connect using MetaMask browser extension",
      onClick: connectMetaMask,
      isPopular: true,
    },
    {
      name: "WalletConnect",
      icon: "📱",
      description: "Scan QR code with your mobile wallet",
      onClick: connectWalletConnect,
      isPopular: true,
    },
    {
      name: "Coinbase Wallet",
      icon: "🔵",
      description: "Connect using Coinbase Wallet",
      onClick: connectCoinbase,
      isPopular: false,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop - Dark overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6 animate-slideUp">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Connect Wallet</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="text-sm font-medium">⚠️ {error}</p>
          </div>
        )}

        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg mb-4">
          <p className="text-sm text-blue-800">
            🔒 Connect your wallet to buy, sell, and manage your NFTs
          </p>
        </div>

        {/* Wallet Options */}
        <div className="space-y-3">
          {walletOptions.map((wallet) => (
            <button
              key={wallet.name}
              onClick={wallet.onClick}
              disabled={isConnecting}
              className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {/* Icon */}
              <span className="text-4xl">{wallet.icon}</span>

              {/* Wallet Info */}
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg">{wallet.name}</span>
                  {wallet.isPopular && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      Popular
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{wallet.description}</p>
              </div>

              {/* Loading Spinner */}
              {isConnecting && connectingWallet === wallet.name && (
                <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
              )}

              {/* Arrow on hover */}
              {!isConnecting && (
                <span className="text-gray-400 group-hover:text-blue-500 transition-colors">
                  →
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600">
            🔒 By connecting your wallet, you agree to our{" "}
            <a href="/terms" className="text-blue-600 hover:underline">
              Terms of Service
            </a>
            . We never store your private keys.
          </p>
        </div>

        {/* New to wallets? Help link */}
        <div className="mt-4 text-center">
          <a
            href="https://ethereum.org/en/wallets/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline"
          >
            New to wallets? Learn more →
          </a>
        </div>
      </div>
    </div>
  );
};

/**
 * USAGE EXAMPLE:
 *
 * import { useState } from 'react';
 * import { WalletConnectModal } from '@/components/WalletConnectModal';
 *
 * function Header() {
 *   const [showModal, setShowModal] = useState(false);
 *   const [walletAddress, setWalletAddress] = useState<string>('');
 *
 *   const handleConnect = (address: string, walletType: string) => {
 *     setWalletAddress(address);
 *     console.log(`Connected ${walletType}:`, address);
 *   };
 *
 *   return (
 *     <div>
 *       {walletAddress ? (
 *         <button>
 *           {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
 *         </button>
 *       ) : (
 *         <button onClick={() => setShowModal(true)}>
 *           Connect Wallet
 *         </button>
 *       )}
 *
 *       <WalletConnectModal
 *         isOpen={showModal}
 *         onClose={() => setShowModal(false)}
 *         onConnect={handleConnect}
 *         requiredChainId={1} // Ethereum mainnet
 *       />
 *     </div>
 *   );
 * }
 */

/**
 * CSS NEEDED (add to globals.css):
 *
 * @keyframes slideUp {
 *   from {
 *     opacity: 0;
 *     transform: translateY(20px);
 *   }
 *   to {
 *     opacity: 1;
 *     transform: translateY(0);
 *   }
 * }
 *
 * .animate-slideUp {
 *   animation: slideUp 0.3s ease-out;
 * }
 */

// TypeScript declaration for window.ethereum (MetaMask)
declare global {
  interface Window {
    ethereum?: any;
    coinbaseWallet?: any;
  }
}

export {};
