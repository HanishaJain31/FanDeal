import {
    Clock,
    CheckCircle,
    XCircle
} from "lucide-react";

import "./PosterStatus.css";

function PosterStatus({ status }) {

    const statusConfig = {
        Pending: {
            icon: Clock,
            className: "pending"
        },
        Approved: {
            icon: CheckCircle,
            className: "approved"
        },
        Rejected: {
            icon: XCircle,
            className: "rejected"
        }
    };

    const config = statusConfig[status];

    if (!config) return null;

    const Icon = config.icon;

    return (
        <span
            className={`fd-poster-status ${config.className}`}
        >
            <Icon size={16} />

            {status}
        </span>
    );
}

export default PosterStatus;