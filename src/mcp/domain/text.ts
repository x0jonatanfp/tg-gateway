import { MAX_TEXT_LENGTH } from "./limits.ts";

export type ParseMode = "plain" | "html" | "markdown";

export const PARSE_MODES: readonly ParseMode[] = ["plain", "html", "markdown"];

export function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");
}

export function prepareText(
	text: string,
	mode: ParseMode,
): { text: string; parseMode: "HTML" | "Markdown" } {
	if (mode === "markdown") return { text, parseMode: "Markdown" };
	if (mode === "html") return { text, parseMode: "HTML" };
	return { text: escapeHtml(text), parseMode: "HTML" };
}

export function textLengthError(length: number): string {
	return `El mensaje tiene ${length} caracteres; Telegram admite ${MAX_TEXT_LENGTH} como máximo. Pártelo en varios mensajes (no se ha enviado nada).`;
}
