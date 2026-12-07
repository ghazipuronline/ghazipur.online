/** A listing is publicly visible only while its plan has not expired. Listings without an expiry (older data) stay visible. */
export const liveClause = () => ({ $or: [{ planExpiresAt: { $exists: false } }, { planExpiresAt: null }, { planExpiresAt: { $gt: new Date() } }] });
/** Use inside a query: `{ districtId, status: "APPROVED", $and: [liveClause()] }` (use `and` so it never clashes with another $or). */
export const isExpired = (d?: Date | string | null) => !!d && new Date(d).getTime() <= Date.now();
export const daysLeft = (d?: Date | string | null) => (d ? Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000) : null);
