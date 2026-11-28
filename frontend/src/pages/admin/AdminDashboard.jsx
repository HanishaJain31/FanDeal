import { Link } from "react-router-dom";
import { PackagePlus, Package, Images } from "lucide-react";

import "./AdminDashboard.css";

function AdminDashboard() {
    const cards = [
        {
            title: "Add Product",
            description: "Create a new food product",
            path: "/admin/products/add",
            icon: PackagePlus
        },
        {
            title: "Manage Products",
            description: "View, update and delete products",
            path: "/admin/products",
            icon: Package
        },
        {
            title: "Review Posters",
            description: "Approve or reject submitted posters",
            path: "/admin/posters",
            icon: Images
        }
    ];

    return (
        <div className="admin-dashboard">

            <h1>Admin Dashboard</h1>

            <p>Manage FanDeal products and user posters.</p>

            <div className="admin-dashboard-grid">

                {cards.map((card) => (
                    <Link
                        key={card.path}
                        to={card.path}
                        className="admin-dashboard-card"
                    >
                        <card.icon size={32} />

                        <h3>{card.title}</h3>

                        <p>{card.description}</p>

                    </Link>
                ))}

            </div>

        </div>
    );
}

export default AdminDashboard;