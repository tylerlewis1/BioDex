export default function formatDate(date: string) {
    if (!date) return "Date not recorded";
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) return "Date not recorded";
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};