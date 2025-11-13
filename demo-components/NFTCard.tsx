/**
 * NFTCard Component - The atomic UI element for displaying NFTs
 *
 * This is the MOST IMPORTANT component in the Kuverse marketplace.
 * It's used everywhere: marketplace, portfolio, search results, collections.
 *
 * Key Features:
 * - Responsive image handling with error states
 * - Rarity badge with color coding
 * - Hover effects for quick actions
 * - Price display or "Not Listed" state
 * - Links to detail page
 * - Quick Buy/List actions on hover
 */

import React, { useState } from "react";
import Image from "next/image"; // Next.js optimized images
import Link from "next/link";

// TypeScript interface defines the exact shape of our data
// This provides autocomplete and type safety
interface NFTCardProps {
  id: string;
  name: string;
  image: string;
  price?: number; // Optional - might not be listed for sale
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
  // State for handling image load errors
  const [imageError, setImageError] = useState(false);

  // State for hover effects (show/hide quick actions)
  const [isHovered, setIsHovered] = useState(false);

  // Color coding for different rarity levels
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
      {/* Rarity Badge - Positioned top-right */}
      <div
        className={`absolute top-2 right-2 ${rarityColors[rarity]} text-white px-3 py-1 rounded-full text-xs font-bold z-10`}
      >
        {rarity}
      </div>

      {/* NFT Image - Clickable link to detail page */}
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
            // Fallback if image fails to load
            <div className="flex items-center justify-center h-full bg-gray-200">
              <span className="text-gray-400">Image not available</span>
            </div>
          )}
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-4">
        {/* Collection name */}
        <p className="text-xs text-gray-500 mb-1">{collection}</p>

        {/* NFT name */}
        <h3 className="font-semibold text-lg mb-2 truncate">{name}</h3>

        {/* Price or "Not Listed" */}
        {price !== undefined ? (
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-600 text-sm">Price</span>
            <span className="font-bold text-lg">Ξ {price}</span>
          </div>
        ) : (
          <div className="text-gray-400 text-sm mb-3">Not listed</div>
        )}

        {/* Quick Actions - Only shown on hover for cleaner UI */}
        {isHovered && (
          <div className="flex gap-2 mt-2 animate-fadeIn">
            {/* Show Quick Buy if NFT is listed and callback provided */}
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

            {/* Show List for Sale if NFT is not listed */}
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

            {/* Always show View Details link */}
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

/**
 * USAGE EXAMPLE:
 *
 * import { NFTCard } from '@/components/NFTCard';
 *
 * function MarketplacePage() {
 *   const handleBuy = (id: string) => {
 *     // Open buy modal or initiate purchase
 *   };
 *
 *   return (
 *     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
 *       <NFTCard
 *         id="1"
 *         name="Cool Ape #123"
 *         image="/nfts/ape.jpg"
 *         price={2.5}
 *         rarity="Legendary"
 *         collection="Bored Apes"
 *         onQuickBuy={() => handleBuy("1")}
 *       />
 *     </div>
 *   );
 * }
 */
