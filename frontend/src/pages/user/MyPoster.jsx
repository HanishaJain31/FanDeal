import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import {
    Lock,
    Trash2,
    ImagePlus,
    RefreshCw
} from "lucide-react";

import { toast } from "react-toastify";

import PosterCanvas from "../../components/poster/PosterCanvas";

import { useConfirm } from "../../components/common/useConfirm";

import {
    fetchMyPoster,
    deleteMyPoster
} from "../../features/posters/posterSlice";

import "./MyPoster.css";


function MyPoster() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const confirm = useConfirm();

    const {
        myPoster,
        loading,
        submitting,
        posterChecked,
        error
    } = useSelector((state) => state.posters);

    const [ready, setReady] = useState(false);


    useEffect(() => {

        let active = true;

        dispatch(fetchMyPoster())
            .finally(() => {

                if (active) {
                    setReady(true);
                }

            });

        return () => {
            active = false;
        };

    }, [dispatch]);

    const handleDelete = async () => {

        if (
            submitting ||
            loading ||
            !posterChecked ||
            !myPoster
        ) return;


        const accepted = await confirm({

            type: "delete",

            title: "Delete Poster",

            message:
                "Are you sure you want to delete your poster? " +
                "You will need to select all three products " +
                "and create it again from scratch.",

            confirmText: "Delete Poster"

        });

        if (!accepted) return;


        try {

            const response = await dispatch(
                deleteMyPoster()
            ).unwrap();

            toast.success(response.message);

            navigate("/", {
                replace: true
            });

        } catch (error) {

            toast.error(
                typeof error === "string"
                    ? error
                    : "Failed to delete poster"
            );
        }
    };


    // Loading State
    if (
        !ready ||
        loading ||
        (submitting && !myPoster)
    ) {
        return (
            <div className="my-poster-empty">

                <p>Loading your poster...</p>

            </div>
        );
    }


    // API Error
    if (!posterChecked || myPoster === undefined) {
        return (
            <div className="my-poster-empty">

                <p role="alert">
                    {error || "Failed to load your poster"}
                </p>

                <button
                    type="button"
                    className="my-poster-create"
                    onClick={handleRefresh}
                    disabled={submitting}
                >
                    Retry
                </button>

            </div>
        );
    }


    // No Existing Poster
    if (myPoster === null) {
        return (
            <div className="my-poster-empty">

                <ImagePlus size={50} />

                <h2>No Poster Created Yet</h2>

                <p>
                    Select your favourite products
                    and create your first poster.
                </p>

                <Link
                    to="/"
                    className="my-poster-create"
                >
                    Create Poster
                </Link>

            </div>
        );
    }


    return (
        <div className="my-poster-page">

            <h1>My Poster</h1>


            {/* Poster Preview */}
            <div className="my-poster-preview">

                <PosterCanvas
                    items={myPoster.items}
                    locked={true}
                />


                <span
                    className={`my-poster-status ${
                        myPoster.status.toLowerCase()
                    }`}
                    role="status"
                >

                    {myPoster.status}

                </span>

            </div>


            {/* Poster Actions */}
            <div className="my-poster-actions">

                <button
                    type="button"
                    className="my-poster-edit"
                    disabled
                >

                    <Lock size={17} />

                    Edit (Locked)

                </button>


                <button
                    type="button"
                    className="my-poster-delete"
                    onClick={handleDelete}
                    disabled={submitting || loading}
                >

                    <Trash2 size={17} />

                    {submitting
                        ? "Deleting..."
                        : "Delete Poster"}

                </button>

            </div>

        </div>
    );
}

export default MyPoster;