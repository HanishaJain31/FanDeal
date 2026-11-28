import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Check } from "lucide-react";

import PosterCanvas from "../../components/poster/PosterCanvas";

import { useConfirm } from "../../components/common/useConfirm";

import {
    fetchMyPoster,
    updatePosition,
    submitPoster
} from "../../features/posters/posterSlice";

import { getImageUrl } from "../../utils/imageUtils";

import "./PosterBuilder.css";


const categories = ["Burger", "Side", "Drink"];

const defaultPositions = {
    Burger: { x: 7, y: 35 },
    Side: { x: 37, y: 35 },
    Drink: { x: 67, y: 35 }
};


function PosterBuilder() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const confirm = useConfirm();

    const canvasRef = useRef(null);
    const dragRef = useRef(null);

    const { products } = useSelector(
        (state) => state.products
    );

    const {
        selectedProducts,
        positions,
        myPoster,
        posterChecked,
        submitting
    } = useSelector((state) => state.posters);

    const [ready, setReady] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [retry, setRetry] = useState(0);
    const [dragPreview, setDragPreview] = useState(null);


    useEffect(() => {

        let active = true;

        setReady(false);
        setLoadError("");

        dispatch(fetchMyPoster())
            .unwrap()
            .then(() => {
                if (active) setReady(true);
            })
            .catch((error) => {
                if (active) setLoadError(error);
            });

        return () => {
            active = false;
        };

    }, [dispatch, retry]);


    const selectedItems = categories
        .map((category) =>
            products.find(
                (product) =>
                    product._id === selectedProducts[category] &&
                    product.category === category
            )
        )
        .filter(Boolean);


    const placedItems = selectedItems
        .filter((product) =>
            positions[product.category]
        )
        .map((product) => ({
            productId: product,
            ...positions[product.category]
        }));


    const allPlaced = placedItems.length === 3;


    const handlePositionChange = (category, x, y) => {

        dispatch(updatePosition({
            category,
            x,
            y
        }));
    };


    const handlePlaceProduct = (product) => {

        if (
            submitting ||
            !posterChecked ||
            myPoster ||
            positions[product.category]
        ) return;

        dispatch(updatePosition({
            category: product.category,
            ...defaultPositions[product.category]
        }));
    };


    const handleTrayPointerDown = (event, product) => {

        if (
            submitting ||
            dragRef.current ||
            event.button !== 0
        ) return;

        dragRef.current = {
            product,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            moved: false
        };

        event.currentTarget.setPointerCapture(
            event.pointerId
        );
    };


    const handleTrayPointerMove = (event) => {

        const drag = dragRef.current;

        if (
            !drag ||
            drag.pointerId !== event.pointerId
        ) return;

        const distance = Math.hypot(
            event.clientX - drag.startX,
            event.clientY - drag.startY
        );

        if (distance > 6) {
            drag.moved = true;
        }

        if (!drag.moved) return;

        setDragPreview({
            product: drag.product,
            x: event.clientX,
            y: event.clientY
        });
    };


    const handleTrayPointerUp = (event) => {

        const drag = dragRef.current;

        if (
            !drag ||
            drag.pointerId !== event.pointerId
        ) return;

        dragRef.current = null;
        setDragPreview(null);

        if (submitting) return;

        const canvas = canvasRef.current
            ?.querySelector(".fd-poster-canvas")
            ?.getBoundingClientRect();

        if (!canvas?.width || !canvas.height) return;

        const insideCanvas =
            event.clientX >= canvas.left &&
            event.clientX <= canvas.right &&
            event.clientY >= canvas.top &&
            event.clientY <= canvas.bottom;

        if (insideCanvas) {

            const x =
                (
                    (event.clientX - canvas.left) /
                    canvas.width
                ) * 100 - 13;

            const y =
                (
                    (event.clientY - canvas.top) /
                    canvas.height
                ) * 100 - 22.5;

            dispatch(updatePosition({

                category: drag.product.category,

                x: Number(
                    Math.max(0, Math.min(74, x))
                        .toFixed(2)
                ),

                y: Number(
                    Math.max(0, Math.min(55, y))
                        .toFixed(2)
                )

            }));

        } else if (!drag.moved) {

            handlePlaceProduct(drag.product);

        }
    };


    const handleTrayPointerCancel = (event) => {

        if (
            dragRef.current?.pointerId === event.pointerId
        ) {
            dragRef.current = null;
            setDragPreview(null);
        }
    };


    const handleSubmit = async () => {

        if (
            submitting ||
            myPoster ||
            !posterChecked
        ) return;

        if (!allPlaced) {

            toast.warning(
                "Please place all three products on the poster"
            );

            return;
        }


        const accepted = await confirm({

            type: "submit",

            title: "Submit Poster",

            message:
                "Are you sure you want to submit your poster? " +
                "Once submitted, it cannot be edited or repositioned.",

            confirmText: "Submit Poster"

        });

        if (!accepted) return;


        const data = {
            items: placedItems.map((item) => ({
                productId: item.productId._id,
                x: item.x,
                y: item.y
            }))
        };


        try {

            const response = await dispatch(
                submitPoster(data)
            ).unwrap();

            toast.success(response.message);

            navigate("/my-poster", {
                replace: true
            });

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Failed to submit poster"
            );

            setReady(false);
            setRetry((previous) => previous + 1);
        }
    };


    if (loadError) {
        return (
            <div className="fd-builder-message">

                <p role="alert">

                    {typeof loadError === "string"
                        ? loadError
                        : "Failed to load poster"}

                </p>

                <button onClick={() =>
                    setRetry((n) => n + 1)
                }>
                    Retry
                </button>

            </div>
        );
    }


    if (!ready || !posterChecked) {
        return (
            <div className="fd-builder-message">
                Loading poster builder...
            </div>
        );
    }


    if (myPoster) {
        return <Navigate to="/my-poster" replace />;
    }


    if (selectedItems.length !== 3) {
        return <Navigate to="/" replace />;
    }


    return (
        <div className="fd-builder">

            <h1>Build Your Poster</h1>


            {/* Landscape Canvas */}
            <div
                ref={canvasRef}
                className={`fd-builder-preview ${
                    dragPreview ? "dragging" : ""
                }`}
            >

                <PosterCanvas
                    items={placedItems}
                    locked={submitting}
                    onPositionChange={handlePositionChange}
                />

            </div>


            {/* Product Tray */}
            <div className="fd-builder-tray">

                {selectedItems.map((product) => {

                    const placed =
                        !!positions[product.category];

                    return (

                        <button
                            key={product._id}
                            type="button"
                            className={`fd-builder-tray-item ${
                                placed ? "placed" : ""
                            }`}
                            title={`Drag ${product.name} onto poster`}
                            aria-label={`Place ${product.name}`}
                            disabled={submitting}

                            onPointerDown={(event) =>
                                handleTrayPointerDown(
                                    event,
                                    product
                                )
                            }

                            onPointerMove={handleTrayPointerMove}

                            onPointerUp={handleTrayPointerUp}

                            onPointerCancel={handleTrayPointerCancel}

                            onLostPointerCapture={
                                handleTrayPointerCancel
                            }

                            onClick={(event) => {

                                if (event.detail === 0) {
                                    handlePlaceProduct(product);
                                }

                            }}
                        >

                            <img
                                src={getImageUrl(product.imageUrl)}
                                alt={product.name}
                                draggable={false}
                            />

                            {placed && (

                                <span className="fd-builder-placed-check">

                                    <Check
                                        size={13}
                                        strokeWidth={3}
                                    />

                                </span>

                            )}

                        </button>

                    );
                })}

            </div>


            {/* Floating Drag Image */}
            {dragPreview && (

                <div
                    className="fd-builder-drag-preview"
                    style={{
                        left: dragPreview.x,
                        top: dragPreview.y
                    }}
                >

                    <img
                        src={getImageUrl(
                            dragPreview.product.imageUrl
                        )}
                        alt=""
                        draggable={false}
                    />

                </div>

            )}


            {/* Submit Poster */}
            <button
                type="button"
                className="fd-builder-submit"
                onClick={handleSubmit}
                disabled={!allPlaced || submitting}
            >

                {submitting
                    ? "Submitting..."
                    : "Submit Poster"}

            </button>


            <p className="fd-builder-hint">

                {allPlaced
                    ? "All products placed. Your poster is ready."
                    : "Drag products onto the poster or click to place them."}

            </p>

        </div>
    );
}

export default PosterBuilder;