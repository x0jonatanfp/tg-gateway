export interface OutgoingMessage {
	chatId: string;
	text?: string;
	parseMode?: "Markdown" | "HTML";
	replyMarkup?: Record<string, unknown>;
}

export interface OutgoingPhoto {
	chatId: string;
	filePath: string;
	caption?: string;
	replyMarkup?: Record<string, unknown>;
}

export interface OutgoingVideo {
	chatId: string;
	filePath: string;
	caption?: string;
	replyMarkup?: Record<string, unknown>;
}

export interface OutgoingMediaGroup {
	chatId: string;
	filePaths: string[];
	caption?: string;
}

export interface IncomingUpdate {
	update_id: number;
	message?: {
		message_id: number;
		text?: string;
		caption?: string;
		chat: { id: number; type: string };
		from?: { id: number; username?: string };
		voice?: unknown;
		audio?: unknown;
		photo?: unknown;
		document?: unknown;
		video?: unknown;
		sticker?: unknown;
	};
	callback_query?: {
		id: string;
		data?: string;
		from: { id: number; username?: string };
		message?: { message_id: number; chat: { id: number } };
	};
}

export interface SendResult {
	chatId: number;
	messageId: number;
}

export type TelegramOperationResult =
	| { ok: true }
	| { ok: false; error: string };
