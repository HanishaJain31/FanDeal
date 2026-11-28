import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Lock, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";

import ProductCard from "../../components/products/ProductCard";

import {
    fetchProducts
} from "../../features/products/productSlice";

import {
    fetchMyPoster,
    selectProduct
} from "../../features/posters/posterSlice";

import "./Home.css";

const categories = ["Burger", "Side", "Drink"];

function Home() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { products } = useSelector(
        (state) => state.products
    );

    const {
        selectedProducts,
        myPoster,
        posterChecked,
        submitting
    } = useSelector((state) => state.posters);

    const [activeCategory, setActiveCategory] =
        useState("Burger");

    const [ready, setReady] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [retry, setRetry] = useState(0);


    // Fetch products and existing poster
    useEffect(() => {
        let active = true;

        setReady(false);
        setLoadError("");

        Promise.all([
            dispatch(fetchProducts()).unwrap(),
            dispatch(fetchMyPoster()).unwrap()
        ])
            .then(() => {
                if (active) setReady(true);
            })
            .catch((error) => {
                if (active) {
                    setLoadError(
                        typeof error === "string"
                            ? error
                            : "Failed to load products"
                    );
                }
            });

        return () => {
            active = false;
        };

    }, [dispatch, retry]);


    // Filter products by active category
    const filteredProducts = products.filter(
        (product) => product.category === activeCategory
    );


    // Get selected product details
    const selectedItems = categories
        .map((category) =>
            products.find(
                (product) =>
                    product._id === selectedProducts[category] &&
                    product.category === category
            )
        )
        .filter(Boolean);


    const totalPrice = selectedItems.reduce(
        (total, product) =>
            total + Number(product.price),
        0
    );

    const allSelected = selectedItems.length === 3;


    const handleSelectProduct = (product) => {
        if (!posterChecked || myPoster || submitting) return;

        dispatch(selectProduct(product));
    };


    const handleContinue = () => {
        if (!posterChecked || myPoster || submitting) return;

        if (!allSelected) {
            toast.warning(
                "Please select one Burger, Side and Drink"
            );
            return;
        }

        navigate("/poster-builder");
    };


    // Error State
    if (loadError) {
        return (
            <div className="fd-home-empty">

                <p role="alert">{loadError}</p>

                <button
                    className="fd-home-continue"
                    onClick={() => setRetry((n) => n + 1)}
                >
                    Retry
                </button>

            </div>
        );
    }


    // Loading State
    if (!ready || !posterChecked) {
        return (
            <div className="fd-home-empty">
                Loading products...
            </div>
        );
    }


    // Existing Poster
    if (myPoster) {
        return (
            <div className="fd-home-locked">

                <Lock size={45} />

                <h2>You already have a poster!</h2>

                <p>
                    Your submitted poster is locked.
                    Delete it before creating another one.
                </p>

                <p>
                    Status: <strong>{myPoster.status}</strong>
                </p>

                <Link
                    to="/my-poster"
                    className="fd-home-continue"
                >
                    View My Poster
                </Link>

            </div>
        );
    }


    return (
        <div className="fd-home">

            {/* Category Tabs */}
            <div
                className="fd-home-tabs"
                aria-label="Product categories"
            >

                {categories.map((category) => (

                    <button
                        key={category}
                        type="button"
                        aria-pressed={activeCategory === category}
                        className={
                            `fd-home-tab ${
                                activeCategory === category
                                    ? "active"
                                    : ""
                            }`
                        }
                        onClick={() =>
                            setActiveCategory(category)
                        }
                    >

                        {category}

                        {selectedItems.some(
                            (item) => item.category === category
                        ) && (
                            <span className="fd-home-tab-check">
                                ✓
                            </span>
                        )}

                    </button>

                ))}

            </div>


            {/* Products Grid */}
            {filteredProducts.length > 0 ? (

                <div className="fd-home-products">

                    {filteredProducts.map((product) => (

                        <ProductCard
                            key={product._id}
                            product={product}
                            selected={
                                selectedProducts[product.category] ===
                                product._id
                            }
                            onSelect={handleSelectProduct}
                        />

                    ))}

                </div>

            ) : (

                <div className="fd-home-empty">
                    No products available in this category.
                </div>

            )}


            {/* Selection Summary */}
            <div className="fd-home-summary">

                <div className="fd-home-summary-details">

                    <strong>
                        {selectedItems.length}/3 Products Selected
                    </strong>

                    <p>
                        Total: ₹{totalPrice.toFixed(2)}
                    </p>

                </div>


                <button
                    type="button"
                    className="fd-home-continue"
                    disabled={!allSelected || submitting}
                    onClick={handleContinue}
                >

                    Continue to Poster

                    <ArrowRight size={18} />

                </button>

            </div>

        </div>
    );
}

export default Home;