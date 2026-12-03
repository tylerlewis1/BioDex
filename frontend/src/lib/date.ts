export default function formatDate(date: string): Promise<string> {
    if (!date) return Promise.resolve("Date not recorded");
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) return Promise.resolve("Date not recorded");
    return Promise.resolve(parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }));
};