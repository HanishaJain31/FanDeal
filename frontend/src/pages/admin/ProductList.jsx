import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import {
    Plus,
    Pencil,
    Trash2,
    Search
} from "lucide-react";

import {
    fetchAdminProducts,
    deleteProduct
} from "../../features/products/productSlice";

import { getImageUrl } from "../../utils/imageUtils";
import { useConfirm } from "../../components/common/useConfirm";

import "./ProductList.css";


function ProductList() {
    const dispatch = useDispatch();
    const confirm = useConfirm();

    const {
        adminProducts,
        loading,
        submitting,
        error
    } = useSelector((state) => state.products);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");


    useEffect(() => {
        dispatch(fetchAdminProducts());
    }, [dispatch]);


    const filteredProducts = adminProducts.filter((product) => {

        const matchesSearch = product.name
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesCategory =
            category === "All" ||
            product.category === category;

        return matchesSearch && matchesCategory;
    });


    const handleDelete = async (product) => {

        if (submitting) return;

        const accepted = await confirm({
            type: "delete",
            title: "Delete Product",
            message:
                `Are you sure you want to delete "${product.name}"?`,
            confirmText: "Delete Product"
        });

        if (!accepted) return;

        try {

            const response = await dispatch(
                deleteProduct(product._id)
            ).unwrap();

            toast.success(response.message);

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Failed to delete product"
            );
        }
    };


    return (
        <div className="product-list-page">

            <div className="product-list-header">

                <div>
                    <h1>Products</h1>

                    <p>
                        Manage your FanDeal product catalog.
                    </p>
                </div>

                <Link
                    to="/admin/products/add"
                    className="product-list-add"
                >
                    <Plus size={18} />

                    Add Product

                </Link>

            </div>


            <div className="product-list-filters">

                <div className="product-list-search">

                    <Search size={18} />

                    <input
                        type="search"
                        aria-label="Search products"
                        placeholder="Search products..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />

                </div>

                <select
                    aria-label="Filter by category"
                    value={category}
                    onChange={(event) =>
                        setCategory(event.target.value)
                    }
                >
                    <option value="All">All Categories</option>
                    <option value="Burger">Burger</option>
                    <option value="Side">Side</option>
                    <option value="Drink">Drink</option>
                </select>

            </div>


            <p className="product-list-count">

                Showing {filteredProducts.length} of{" "}
                {adminProducts.length} products

            </p>


            {loading ? (

                <div className="product-list-empty">
                    Loading products...
                </div>

            ) : error && adminProducts.length === 0 ? (

                <div className="product-list-empty">

                    <p>{error}</p>

                    <button onClick={() =>
                        dispatch(fetchAdminProducts())
                    }>
                        Retry
                    </button>

                </div>

            ) : filteredProducts.length === 0 ? (

                <div className="product-list-empty">
                    No products found.
                </div>

            ) : (

                <div className="product-list-table-wrapper">

                    <table className="product-list-table">

                        <thead>

                            <tr>
                                <th>Image</th>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filteredProducts.map((product) => (

                                <tr key={product._id}>

                                    <td>

                                        <img
                                            src={getImageUrl(
                                                product.imageUrl
                                            )}
                                            alt={product.name}
                                            className="product-list-image"
                                            loading="lazy"
                                        />

                                    </td>

                                    <td>
                                        {product.name}
                                    </td>

                                    <td>

                                        <span
                                            className={
                                                `product-list-category ${
                                                    product.category.toLowerCase()
                                                }`
                                            }
                                        >
                                            {product.category}
                                        </span>

                                    </td>

                                    <td>

                                        ₹{Number(
                                            product.price
                                        ).toFixed(2)}

                                    </td>

                                    <td>

                                        <div className="product-list-actions">

                                            <Link
                                                to={`/admin/products/edit/${product._id}`}
                                                className="product-list-edit"
                                                aria-label={`Edit ${product.name}`}
                                                title="Edit product"
                                            >
                                                <Pencil size={17} />
                                            </Link>


                                            <button
                                                type="button"
                                                className="product-list-delete"
                                                disabled={submitting}
                                                aria-label={`Delete ${product.name}`}
                                                title="Delete product"
                                                onClick={() =>
                                                    handleDelete(product)
                                                }
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default ProductList;