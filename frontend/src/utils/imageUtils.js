export const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (/^https?:\/\//i.test(imageUrl)) {
        return imageUrl;
    }

    const serverUrl = import.meta.env.VITE_SERVER_URL;

    return `${serverUrl.replace(/\/$/, "")}/${imageUrl.replace(/^\//, "")}`;
};