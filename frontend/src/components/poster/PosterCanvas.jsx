import { useRef } from "react";

import { getImageUrl } from "../../utils/imageUtils";
import background from "../../assets/fixed_background.svg";

import "./PosterCanvas.css";

function PosterCanvas({
    items = [],
    locked = false,
    onPositionChange
}) {
    const canvasRef = useRef(null);
    const dragRef = useRef(null);

    const handlePointerDown = (event, item) => {
        if (locked || !onPositionChange) return;
        if (event.button !== 0 || dragRef.current) return;

        event.preventDefault();

        const imageRect =
            event.currentTarget.getBoundingClientRect();

        dragRef.current = {
            productId: item.productId._id,
            pointerId: event.pointerId,
            offsetX: event.clientX - imageRect.left,
            offsetY: event.clientY - imageRect.top
        };

        event.currentTarget.setPointerCapture(
            event.pointerId
        );
    };


    const handlePointerMove = (event, item) => {
        if (
            locked ||
            !dragRef.current ||
            !onPositionChange
        ) return;

        const drag = dragRef.current;

        if (
            drag.productId !== item.productId._id ||
            drag.pointerId !== event.pointerId
        ) return;

        const canvas =
            canvasRef.current.getBoundingClientRect();

        const image =
            event.currentTarget.getBoundingClientRect();

        const maxX = Math.max(
            0,
            canvas.width - image.width
        );

        const maxY = Math.max(
            0,
            canvas.height - image.height
        );

        const left = Math.max(
            0,
            Math.min(
                event.clientX - canvas.left - drag.offsetX,
                maxX
            )
        );

        const top = Math.max(
            0,
            Math.min(
                event.clientY - canvas.top - drag.offsetY,
                maxY
            )
        );

        const x = Number(
            ((left / canvas.width) * 100).toFixed(2)
        );

        const y = Number(
            ((top / canvas.height) * 100).toFixed(2)
        );

        onPositionChange(
            item.productId.category,
            x,
            y
        );
    };


    const handlePointerEnd = (event) => {
        if (
            dragRef.current?.pointerId === event.pointerId
        ) {
            dragRef.current = null;
        }
    };


    return (
        <div
            ref={canvasRef}
            className="fd-poster-canvas"
            style={{
                backgroundImage: `url(${background})`
            }}
        >
            {items.map((item) => {

                const product = item.productId;

                if (!product?._id) return null;

                return (
                    <img
                        key={product._id}
                        src={getImageUrl(product.imageUrl)}
                        alt={product.name}
                        draggable={false}
                        className={
                            `fd-poster-item ${locked ? "locked" : ""}`
                        }
                        style={{
                            left: `${item.x}%`,
                            top: `${item.y}%`
                        }}
                        onPointerDown={(event) =>
                            handlePointerDown(event, item)
                        }
                        onPointerMove={(event) =>
                            handlePointerMove(event, item)
                        }
                        onPointerUp={handlePointerEnd}
                        onPointerCancel={handlePointerEnd}
                        onLostPointerCapture={handlePointerEnd}
                    />
                );
            })}
        </div>
    );
}

export default PosterCanvas;