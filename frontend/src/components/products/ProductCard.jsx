import { CheckCircle } from "lucide-react";
import { getImageUrl } from "../../utils/imageUtils";

import "./ProductCard.css";

function ProductCard({ product, selected, onSelect }) {
    return (
        <button
            type="button"
            className={`fd-product-card ${selected ? "selected" : ""}`}
            onClick={() => onSelect(product)}
            aria-pressed={selected}
        >
            {selected && (
                <CheckCircle
                    className="fd-product-check"
                    size={24}
                />
            )}

            <img
                src={getImageUrl(product.imageUrl)}
                alt={product.name}
                loading="lazy"
            />

            <h3>{product.name}</h3>

            <p>₹{Number(product.price).toFixed(2)}</p>

            <span className="fd-product-select">
                {selected ? "Selected" : "Select"}
            </span>
        </button>
    );
}

export default ProductCard;