/**
 * TransactionStatusToast Component - Transaction Lifecycle Feedback
 *
 * This component is CRITICAL for user experience because:
 * - Blockchain transactions take 10-60 seconds (sometimes longer)
 * - Users need to know what's happening
 * - Without feedback, users will click "buy" multiple times (duplicate transactions)
 * - Failed transactions need clear error messages
 *
 * Three states:
 * 1. PENDING: Transaction submitted, waiting for blockchain confirmation
 * 2. SUCCESS: Transaction confirmed on blockchain
 * 3. FAILED: Transaction rejected or reverted
 */

import React, { useEffect } from "react";

export type TransactionStatus = "pending" | "success" | "failed";

interface TransactionStatusToastProps {
  status: TransactionStatus;
  txHash?: string; // Transaction hash for linking to block explorer
  message?: string; // Custom message
  onClose: () => void;
  onRetry?: () => void; // Callback for retry button (failed transactions)
  autoCloseDelay?: number; // Auto-close after X milliseconds (for success)
}

export const TransactionStatusToast: React.FC<TransactionStatusToastProps> = ({
  status,
  txHash,
  message,
  onClose,
  onRetry,
  autoCloseDelay = 5000, // 5 seconds default
}) => {
  /**
   * Auto-close on success
   * This hook runs when status changes to 'success'
   * After 5 seconds, it automatically closes the toast
   */
  useEffect(() => {
    if (status === "success" && autoCloseDelay > 0) {
      const timer = setTimeout(onClose, autoCloseDelay);

      // Cleanup: cancel timer if component unmounts
      return () => clearTimeout(timer);
    }
  }, [status, autoCloseDelay, onClose]);

  /**
   * Configuration for each transaction status
   * This makes it easy to customize appearance and messaging
   */
  const statusConfig = {
    pending: {
      icon: "⏳",
      color: "bg-blue-500",
      borderColor: "border-blue-500",
      title: "Transaction Pending",
      defaultMessage:
        "Please confirm in your wallet and wait for blockchain confirmation...",
    },
    success: {
      icon: "✅",
      color: "bg-green-500",
      borderColor: "border-green-500",
      title: "Transaction Successful",
      defaultMessage: "Your transaction was confirmed on the blockchain!",
    },
    failed: {
      icon: "❌",
      color: "bg-red-500",
      borderColor: "border-red-500",
      title: "Transaction Failed",
      defaultMessage: "Your transaction failed. Please try again.",
    },
  };

  const config = statusConfig[status];

  /**
   * Build Etherscan (or other explorer) URL
   * This lets users verify their transaction on the blockchain
   */
  const explorerUrl = txHash ? `https://etherscan.io/tx/${txHash}` : null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slideIn max-w-md">
      <div
        className={`bg-white rounded-lg shadow-2xl border-l-4 ${config.borderColor} overflow-hidden`}
      >
        {/* Colored top bar - visual indicator of status */}
        <div className={`h-1 ${config.color}`} />

        <div className="p-4">
          {/* Header with icon and title */}
          <div className="flex items-start gap-3 mb-2">
            <span className="text-3xl flex-shrink-0">{config.icon}</span>

            <div className="flex-1">
              <h3 className="font-bold text-lg">{config.title}</h3>
              <p className="text-gray-600 text-sm mt-1">
                {message || config.defaultMessage}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl flex-shrink-0"
              aria-label="Close notification"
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

          {/* Additional Info Based on Status */}

          {/* PENDING: Show loading spinner and estimate */}
          {status === "pending" && (
            <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
              <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
              <span>Waiting for confirmation... (typically 15-60 seconds)</span>
            </div>
          )}

          {/* SUCCESS: Show auto-close countdown */}
          {status === "success" && (
            <div className="mt-2 text-xs text-gray-500">
              This notification will close automatically
            </div>
          )}

          {/* FAILED: Show retry button */}
          {status === "failed" && onRetry && (
            <button
              onClick={onRetry}
              className="w-full mt-3 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors font-medium"
            >
              Retry Transaction
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * USAGE EXAMPLE - Buy NFT Flow:
 *
 * import { useState } from 'react';
 * import { TransactionStatusToast, TransactionStatus } from '@/components/TransactionStatusToast';
 *
 * function NFTBuyButton({ nftId, price }) {
 *   const [txStatus, setTxStatus] = useState<TransactionStatus | null>(null);
 *   const [txHash, setTxHash] = useState<string>('');
 *
 *   const handleBuy = async () => {
 *     try {
 *       // 1. Show pending state
 *       setTxStatus('pending');
 *
 *       // 2. Submit transaction to blockchain
 *       const tx = await buyNFTContract.buy(nftId, { value: price });
 *       setTxHash(tx.hash);
 *
 *       // 3. Wait for confirmation (this can take 15-60 seconds)
 *       await tx.wait();
 *
 *       // 4. Show success!
 *       setTxStatus('success');
 *
 *     } catch (error) {
 *       // 5. Show failure
 *       console.error('Transaction failed:', error);
 *       setTxStatus('failed');
 *     }
 *   };
 *
 *   return (
 *     <>
 *       <button
 *         onClick={handleBuy}
 *         disabled={txStatus === 'pending'}
 *       >
 *         {txStatus === 'pending' ? 'Buying...' : `Buy for ${price} ETH`}
 *       </button>
 *
 *       {txStatus && (
 *         <TransactionStatusToast
 *           status={txStatus}
 *           txHash={txHash}
 *           onClose={() => setTxStatus(null)}
 *           onRetry={txStatus === 'failed' ? handleBuy : undefined}
 *         />
 *       )}
 *     </>
 *   );
 * }
 */

/**
 * CSS NEEDED (add to globals.css):
 *
 * @keyframes slideIn {
 *   from {
 *     transform: translateX(400px);
 *     opacity: 0;
 *   }
 *   to {
 *     transform: translateX(0);
 *     opacity: 1;
 *   }
 * }
 *
 * .animate-slideIn {
 *   animation: slideIn 0.3s ease-out;
 * }
 */

/**
 * IMPORTANT NOTES FOR YOUR MEETING:
 *
 * 1. Why this matters:
 *    - Blockchain transactions are SLOW (not instant like web2)
 *    - Users panic if they don't see feedback
 *    - Clear communication reduces support tickets
 *
 * 2. Edge cases to handle:
 *    - User rejects transaction in wallet (show failed immediately)
 *    - Transaction stuck in mempool (show pending with longer timeout)
 *    - Gas price too low (transaction never confirms)
 *    - User closes browser during pending (need persistence)
 *
 * 3. Improvements you could suggest:
 *    - Sound notification on success/failure
 *    - Push notifications for long transactions
 *    - Transaction history list (not just toasts)
 *    - Gas estimation before submitting
 *    - "Speed up" option for pending transactions
 */
