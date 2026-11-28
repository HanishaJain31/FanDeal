import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { X } from "lucide-react";

import PosterCanvas from "../../components/poster/PosterCanvas";
import PosterStatus from "../../components/poster/PosterStatus";

import { useConfirm } from "../../components/common/useConfirm";

import {
    fetchAdminPosters,
    updatePosterStatus
} from "../../features/posters/posterSlice";

import "./PosterReview.css";


function PosterReview() {
    const dispatch = useDispatch();
    const confirm = useConfirm();
    const dialogRef = useRef(null);

    const {
        adminPosters,
        adminLoading,
        adminSubmitting,
        adminError
    } = useSelector((state) => state.posters);

    const [previewId, setPreviewId] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [ready, setReady] = useState(false);


    useEffect(() => {
        let active = true;

        dispatch(fetchAdminPosters()).finally(() => {
            if (active) setReady(true);
        });

        return () => {
            active = false;
        };

    }, [dispatch]);


    const previewPoster = adminPosters.find(
        (poster) => poster._id === previewId
    );


    useEffect(() => {

        const dialog = dialogRef.current;

        if (previewPoster && dialog && !dialog.open) {
            dialog.showModal();
        } else if (!previewPoster && dialog?.open) {
            dialog.close();
        }

    }, [previewPoster]);


    const handleClosePreview = () => {
        dialogRef.current?.close();
        setPreviewId(null);
    };


    const handleStatusUpdate = async (poster, status) => {

        if (
            adminSubmitting ||
            adminLoading ||
            poster.status !== "Pending"
        ) return;

        const approve = status === "Approved";

        const action = approve ? "approve" : "reject";

        const accepted = await confirm({
            type: approve ? "approve" : "reject",

            title: approve
                ? "Approve Poster"
                : "Reject Poster",

            message:
                `Are you sure you want to ${action} this poster? ` +
                "This decision cannot be changed.",

            confirmText: approve ? "Approve" : "Reject"
        });

        if (!accepted) return;

        setUpdatingId(poster._id);

        try {

            const response = await dispatch(
                updatePosterStatus({
                    id: poster._id,
                    status
                })
            ).unwrap();

            toast.success(response.message);

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Failed to update poster status"
            );

            dispatch(fetchAdminPosters());

        } finally {
            setUpdatingId(null);
        }
    };


    return (
        <div className="poster-review-page">

            <h1>User Poster Submissions</h1>

            {!ready || adminLoading ? (

                <div className="poster-review-empty">
                    Loading posters...
                </div>

            ) : adminError && adminPosters.length === 0 ? (

                <div className="poster-review-empty">

                    <p role="alert">{adminError}</p>

                    <button
                        className="poster-review-retry"
                        onClick={() =>
                            dispatch(fetchAdminPosters())
                        }
                    >
                        Retry
                    </button>

                </div>

            ) : adminPosters.length === 0 ? (

                <div className="poster-review-empty">
                    No poster submissions found.
                </div>

            ) : (

                <div className="poster-review-list">

                    {adminError && (
                        <p
                            className="poster-review-error"
                            role="alert"
                        >
                            {adminError}
                        </p>
                    )}

                    {adminPosters.map((poster) => {

                        const disabled =
                            adminSubmitting ||
                            adminLoading ||
                            poster.status !== "Pending";

                        return (

                            <div
                                key={poster._id}
                                className="poster-review-row"
                            >

                                {/* Poster Thumbnail */}
                                <div className="poster-review-thumbnail">

                                    <PosterCanvas
                                        items={poster.items}
                                        locked={true}
                                    />

                                    <button
                                        type="button"
                                        className="poster-review-preview-button"
                                        title="View full poster"
                                        aria-label={`View poster of ${
                                            poster.userId?.email ||
                                            "user"
                                        }`}
                                        onClick={() =>
                                            setPreviewId(poster._id)
                                        }
                                    />

                                </div>


                                {/* User Email */}
                                <div className="poster-review-email">

                                    {poster.userId?.email ||
                                        "Email unavailable"}

                                </div>


                                {/* Status */}
                                <div className="poster-review-status">

                                    <PosterStatus
                                        status={poster.status}
                                    />

                                </div>


                                {/* Review Actions */}
                                <div className="poster-review-actions">

                                    <button
                                        type="button"
                                        className="poster-review-approve"
                                        disabled={disabled}
                                        title={
                                            poster.status !== "Pending"
                                                ? "Review completed"
                                                : "Approve poster"
                                        }
                                        onClick={() =>
                                            handleStatusUpdate(
                                                poster,
                                                "Approved"
                                            )
                                        }
                                    >

                                        {updatingId === poster._id &&
                                            adminSubmitting
                                            ? "Updating..."
                                            : "Approve"}

                                    </button>

                                    <button
                                        type="button"
                                        className="poster-review-reject"
                                        disabled={disabled}
                                        title={
                                            poster.status !== "Pending"
                                                ? "Review completed"
                                                : "Reject poster"
                                        }
                                        onClick={() =>
                                            handleStatusUpdate(
                                                poster,
                                                "Rejected"
                                            )
                                        }
                                    >

                                        Reject

                                    </button>

                                </div>

                            </div>

                        );
                    })}

                </div>

            )}


            {/* Full Poster Preview */}
            <dialog
                ref={dialogRef}
                className="poster-review-dialog"
                aria-labelledby="poster-preview-title"
                onClose={() => setPreviewId(null)}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        handleClosePreview();
                    }
                }}
            >

                {previewPoster && (

                    <div className="poster-review-modal">

                        <div className="poster-review-modal-header">

                            <div>

                                <h2 id="poster-preview-title">
                                    Poster Preview
                                </h2>

                                <p>
                                    {previewPoster.userId?.email}
                                </p>

                            </div>

                            <button
                                type="button"
                                className="poster-review-close"
                                aria-label="Close preview"
                                onClick={handleClosePreview}
                            >
                                <X size={22} />
                            </button>

                        </div>


                        <div className="poster-review-modal-status">

                            <PosterStatus
                                status={previewPoster.status}
                            />

                        </div>


                        <PosterCanvas
                            items={previewPoster.items}
                            locked={true}
                        />

                    </div>

                )}

            </dialog>

        </div>
    );
}

export default PosterReview;