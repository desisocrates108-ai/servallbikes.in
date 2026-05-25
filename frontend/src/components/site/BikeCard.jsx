import React from "react";
import { Link } from "react-router-dom";
import { Heart, Star, Zap, Fuel, GitCompareArrows, Check } from "lucide-react";
import { formatPriceRange } from "@/lib/api";

const BikeCard = ({ bike, onWishlist, onCompare, wishlisted, multiSelect, selected, onToggleSelect, dimmed }) => {
    if (!bike) return null;
    const isElectric = bike.fuel_type === "Electric";

    return (
        <div className={`bike-card relative ${dimmed ? "opacity-70" : ""}`} data-testid={`bike-card-${bike.id}`}>
            {multiSelect && (
                <button
                    onClick={(e) => { e.preventDefault(); onToggleSelect?.(bike); }}
                    className={`absolute top-3 left-3 z-10 w-7 h-7 rounded-md border-2 flex items-center justify-center transition-colors
                        ${selected ? "bg-[#ED1C24] border-[#ED1C24]" : "bg-white border-[#e5e7eb]"}`}
                    data-testid={`bike-select-${bike.id}`}
                    aria-label="Select for compare"
                >
                    {selected && <Check size={14} className="text-white" />}
                </button>
            )}

            <Link to={`/bikes/${bike.id}`} className="block">
                <div className="relative aspect-[4/3] bg-[#f3f4f6] overflow-hidden">
                    <img src={bike.image} alt={bike.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
                    <span className="absolute top-3 right-3 chip chip-brand" data-testid={`bike-brand-${bike.id}`}>{bike.brand}</span>
                    {bike.is_upcoming && (
                        <div className="absolute inset-0 backdrop-blur-[3px] bg-black/30 flex items-center justify-center">
                            <span className="chip chip-red bg-[#ED1C24] text-white px-3 py-1 text-xs font-bold">Coming Soon</span>
                        </div>
                    )}
                </div>
            </Link>

            <div className="p-4 flex flex-col gap-3 flex-1">
                <Link to={`/bikes/${bike.id}`} className="block">
                    <p className="text-xs text-[#7a7a84] uppercase tracking-wider">{bike.subcategory}</p>
                    <h3 className="font-display font-bold text-base text-[#0f0f12] leading-tight mt-0.5">{bike.name}</h3>
                </Link>

                <div className="flex items-center gap-2 text-xs text-[#4a4a52]">
                    <span className="flex items-center gap-1"><Star size={12} className="fill-[#ED1C24] text-[#ED1C24]" /> {bike.rating?.toFixed(1)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                        {isElectric ? <Zap size={12} /> : <Fuel size={12} />}
                        {isElectric ? "Electric" : `${bike.engine_cc}cc`}
                    </span>
                    <span>•</span>
                    <span>{isElectric ? `${bike.range_km} km` : `${bike.mileage} kmpl`}</span>
                </div>

                <div className="flex items-end justify-between mt-auto">
                    <div>
                        <p className="text-xs text-[#7a7a84]">Ex-showroom</p>
                        <p className="font-display font-bold text-lg text-[#0f0f12]" data-testid={`bike-price-${bike.id}`}>{formatPriceRange(bike.price_min, bike.price_max)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                        <button onClick={(e) => { e.preventDefault(); onWishlist?.(bike); }}
                            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${wishlisted ? "border-[#ED1C24] bg-[#ED1C24] text-white" : "border-[#e5e7eb] hover:border-[#ED1C24] hover:text-[#ED1C24]"}`}
                            data-testid={`bike-wishlist-${bike.id}`}
                            aria-label="Wishlist">
                            <Heart size={15} fill={wishlisted ? "currentColor" : "none"} />
                        </button>
                        <button onClick={(e) => { e.preventDefault(); onCompare?.(bike); }}
                            className="w-9 h-9 rounded-full border border-[#e5e7eb] hover:border-[#ED1C24] hover:text-[#ED1C24] flex items-center justify-center"
                            data-testid={`bike-compare-${bike.id}`}
                            aria-label="Compare">
                            <GitCompareArrows size={15} />
                        </button>
                    </div>
                </div>

                <Link to={`/bikes/${bike.id}`} className="btn btn-white btn-sm w-full justify-center" data-testid={`bike-view-${bike.id}`}>
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default BikeCard;
