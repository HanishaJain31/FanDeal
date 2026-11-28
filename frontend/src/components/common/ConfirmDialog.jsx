import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    AlertTriangle,
    CheckCircle,
    LogOut,
    Send,
    Trash2,
    XCircle
} from "lucide-react";

import { ConfirmContext } from "./useConfirm";

import "./ConfirmDialog.css";

const icons = {
    logout: LogOut,
    approve: CheckCircle,
    reject: XCircle,
    delete: Trash2,
    submit: Send
};

function ConfirmDialogProvider({ children }) {
    const [request, setRequest] = useState(null);

    const pending = useRef(null);
    const dialogRef = useRef(null);
    const cancelRef = useRef(null);

    const confirm = useCallback((options) => {

        if (pending.current) {
            return Promise.resolve(false);
        }

        return new Promise((resolve) => {
            pending.current = resolve;
            setRequest(options);
        });

    }, []);


    const settle = useCallback((answer) => {

        const resolve = pending.current;

        if (!resolve) return;

        pending.current = null;

        dialogRef.current?.close();

        setRequest(null);

        resolve(answer);

    }, []);


    useEffect(() => {

        const dialog = dialogRef.current;

        if (request && dialog && !dialog.open) {
            dialog.showModal();
            cancelRef.current?.focus();
        }

    }, [request]);


    useEffect(() => {

        return () => {
            const resolve = pending.current;

            pending.current = null;

            if (resolve) resolve(false);
        };

    }, []);


    const Icon = icons[request?.type] || AlertTriangle;

    const tone =
        request?.type === "approve"
            ? "success"
            : request?.type === "submit"
                ? "primary"
                : "danger";


    return (
        <ConfirmContext.Provider value={confirm}>

            {children}

            <dialog
                ref={dialogRef}
                className="fd-confirm-dialog"
                aria-labelledby="fd-confirm-title"
                aria-describedby="fd-confirm-message"
                onCancel={(event) => {
                    event.preventDefault();
                    settle(false);
                }}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        settle(false);
                    }
                }}
            >

                {request && (

                    <div
                        className={`fd-confirm-content ${tone}`}
                    >

                        <div className="fd-confirm-icon">
                            <Icon size={28} />
                        </div>

                        <h2 id="fd-confirm-title">
                            {request.title}
                        </h2>

                        <p id="fd-confirm-message">
                            {request.message}
                        </p>

                        <div className="fd-confirm-actions">

                            <button
                                ref={cancelRef}
                                type="button"
                                className="fd-confirm-cancel"
                                onClick={() => settle(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="fd-confirm-accept"
                                onClick={() => settle(true)}
                            >
                                {request.confirmText || "Confirm"}
                            </button>

                        </div>

                    </div>

                )}

            </dialog>

        </ConfirmContext.Provider>
    );
}

export default ConfirmDialogProvider;