import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft } from "lucide-react";

import {
    fetchAdminProducts,
    updateProduct
} from "../../features/products/productSlice";

import { getImageUrl } from "../../utils/imageUtils";

import "./EditProduct.css";

function EditProduct() {
    const { id } = useParams();
    const dispatch = useDispatch();

    const { adminProducts } = useSelector(
        (state) => state.products
    );

    const [ready, setReady] = useState(false);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        let active = true;

        dispatch(fetchAdminProducts())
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
    }, [dispatch]);

    const product = adminProducts.find(
        (item) => item._id === id
    );

    if (loadError) {
        return <p role="alert">{loadError}</p>;
    }

    if (!ready) {
        return <p>Loading product...</p>;
    }

    if (!product) {
        return (
            <div>
                <p>Product not found.</p>
                <Link to="/admin/products">
                    Back to Products
                </Link>
            </div>
        );
    }

    return (
        <EditProductForm
            key={product._id}
            product={product}
        />
    );
}


function EditProductForm({ product }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { submitting } = useSelector(
        (state) => state.products
    );

    const [formData, setFormData] = useState({
        name: product.name,
        category: product.category,
        price: String(product.price)
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    useEffect(() => {
        if (!image) {
            setPreview("");
            return;
        }

        const url = URL.createObjectURL(image);

        setPreview(url);

        return () => URL.revokeObjectURL(url);

    }, [image]);


    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };


    const handleImageChange = (event) => {
        const file = event.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP are allowed");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size cannot exceed 5 MB");
            event.target.value = "";
            return;
        }

        setImage(file);
        event.target.value = "";
    };


    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitting) return;

        if (formData.name.trim().length < 2) {
            toast.warning("Please enter a valid product name");
            return;
        }

        if (
            formData.price.trim() === "" ||
            !Number.isFinite(Number(formData.price)) ||
            Number(formData.price) < 0
        ) {
            toast.warning("Please enter a valid price");
            return;
        }

        const data = new FormData();

        if (formData.name.trim() !== product.name) {
            data.append("name", formData.name.trim());
        }

        if (formData.category !== product.category) {
            data.append("category", formData.category);
        }

        if (Number(formData.price) !== Number(product.price)) {
            data.append("price", formData.price);
        }

        if (image) {
            data.append("image", image);
        }

        if ([...data.keys()].length === 0) {
            toast.info("No changes to update");
            return;
        }

        try {
            const response = await dispatch(
                updateProduct({
                    id: product._id,
                    data
                })
            ).unwrap();

            toast.success(response.message);

            navigate("/admin/products");

        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Failed to update product"
            );
        }
    };


    return (
        <div className="edit-product-page">

            <Link
                to="/admin/products"
                className="edit-product-back"
            >
                <ArrowLeft size={18} />
                Back to Products
            </Link>

            <h1>Edit Product</h1>

            <p className="edit-product-subtitle">
                Update existing product information.
            </p>

            <form
                className="edit-product-form"
                onSubmit={handleSubmit}
            >

                <label htmlFor="edit-name">Product Name</label>

                <input
                    id="edit-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />

                <label htmlFor="edit-category">Category</label>

                <select
                    id="edit-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                >
                    <option value="Burger">Burger</option>
                    <option value="Side">Side</option>
                    <option value="Drink">Drink</option>
                </select>

                <label htmlFor="edit-price">Price (₹)</label>

                <input
                    id="edit-price"
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                />

                <label>Product Image</label>

                <div className="edit-product-preview">
                    <img
                        src={
                            preview ||
                            getImageUrl(product.imageUrl)
                        }
                        alt={product.name}
                    />
                </div>

                <label
                    htmlFor="edit-image"
                    className="edit-product-image-label"
                >
                    Replace Image (Optional)
                </label>

                <input
                    id="edit-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                />

                {image && (
                    <button
                        type="button"
                        className="edit-product-remove"
                        onClick={() => setImage(null)}
                    >
                        Undo Image Replacement
                    </button>
                )}

                <small>
                    JPG, PNG or WEBP — Maximum 5 MB.
                    Leave unchanged to keep the existing image.
                </small>

                <div className="edit-product-actions">

                    <Link
                        to="/admin/products"
                        className="edit-product-cancel"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="edit-product-submit"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Updating..."
                            : "Update Product"}
                    </button>

                </div>

            </form>

        </div>
    );
}

export default EditProduct;