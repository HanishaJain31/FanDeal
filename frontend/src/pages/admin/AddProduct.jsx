import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { UploadCloud, ArrowLeft, X } from "lucide-react";

import { createProduct } from "../../features/products/productSlice";

import "./AddProduct.css";

function AddProduct() {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { submitting } = useSelector(
        (state) => state.products
    );

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        price: ""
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
            toast.error("Only JPG, PNG and WEBP images are allowed");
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

        if (!formData.category) {
            toast.warning("Please select a category");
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

        if (!image) {
            toast.warning("Please upload a product image");
            return;
        }

        const data = new FormData();

        data.append("name", formData.name.trim());
        data.append("category", formData.category);
        data.append("price", formData.price);
        data.append("image", image);

        try {

            const response = await dispatch(
                createProduct(data)
            ).unwrap();

            toast.success(response.message);

            navigate("/admin/products");

        } catch (error) {
            toast.error(
                typeof error === "string"
                    ? error
                    : "Failed to create product"
            );
        }
    };


    return (
        <div className="add-product-page">

            <Link
                to="/admin/products"
                className="add-product-back"
            >
                <ArrowLeft size={18} />
                Back to Products
            </Link>

            <h1>Add Product</h1>

            <p className="add-product-subtitle">
                Add a new product to the FanDeal menu.
            </p>

            <form
                className="add-product-form"
                onSubmit={handleSubmit}
            >

                <label htmlFor="product-name">
                    Product Name
                </label>

                <input
                    id="product-name"
                    type="text"
                    name="name"
                    placeholder="Enter product name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />

                <label htmlFor="product-category">
                    Category
                </label>

                <select
                    id="product-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select category</option>
                    <option value="Burger">Burger</option>
                    <option value="Side">Side</option>
                    <option value="Drink">Drink</option>
                </select>

                <label htmlFor="product-price">
                    Price (₹)
                </label>

                <input
                    id="product-price"
                    type="number"
                    name="price"
                    placeholder="Enter product price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                />

                <label>Product Image</label>

                {preview ? (

                    <div className="add-product-preview">

                        <img
                            src={preview}
                            alt="Product preview"
                        />

                        <button
                            type="button"
                            className="add-product-remove"
                            aria-label="Remove image"
                            onClick={() => setImage(null)}
                        >
                            <X size={18} />
                        </button>

                    </div>

                ) : (

                    <label className="add-product-upload">

                        <UploadCloud size={35} />

                        <strong>Click to upload image</strong>

                        <span>JPG, PNG or WEBP — Max 5 MB</span>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                        />

                    </label>

                )}

                <div className="add-product-actions">

                    <Link
                        to="/admin/products"
                        className="add-product-cancel"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="add-product-submit"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Saving..."
                            : "Add Product"}
                    </button>

                </div>

            </form>

        </div>
    );
}

export default AddProduct;