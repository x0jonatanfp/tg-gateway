
const TRANSIENT_NETWORK_CODES = new Set([
	"ECONNRESET",
	"ETIMEDOUT",
	"ENETUNREACH",
	"EHOSTUNREACH",
	"EPIPE",
	"UND_ERR_SOCKET",
	"UND_ERR_CONNECT_TIMEOUT",
]);

export function isTransientNetworkError(err: unknown): boolean {
	const e = err as Error & {
		name?: string;
		cause?: { code?: string; message?: string };
	};
	if (e?.name === "TimeoutError" || e?.name === "AbortError") return true;
	if (e?.cause?.code && TRANSIENT_NETWORK_CODES.has(e.cause.code)) return true;
	if (String(e?.message ?? e).includes("fetch failed")) return true;
	return false;
}

export function backoffWithJitter(attempt: number): number {
	const base = 250 * Math.pow(2, attempt);
	const jitter = base * 0.4 * (Math.random() - 0.5);
	return Math.max(50, Math.round(base + jitter));
}
