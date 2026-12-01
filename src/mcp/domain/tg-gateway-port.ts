export interface SendResult {
	messageId: number;
}

export interface TgHealth {
	ok: boolean;
	alive: boolean;
	uptimeSeconds: number;
	breaker?: { state: string; failures: number };
}

export interface SendTextInput {
	chatId: string;
	text: string;
	parseMode: "HTML" | "Markdown";
}

export interface SendMediaInput {
	chatId: string;
	filePath: string;
	caption?: string;
}

export interface SendAlbumInput {
	chatId: string;
	filePaths: string[];
	caption?: string;
}

export interface EditButtonsInput {
	chatId: string;
	messageId: number;
	replyMarkup: Record<string, unknown>;
}

export interface DeleteMessageInput {
	chatId: string;
	messageId: number;
}

export interface TgGatewayPort {
	health(): Promise<TgHealth>;
	sendText(input: SendTextInput): Promise<SendResult>;
	sendPhoto(input: SendMediaInput): Promise<SendResult>;
	sendVideo(input: SendMediaInput): Promise<SendResult>;
	sendAlbum(input: SendAlbumInput): Promise<SendResult>;
	editButtons(input: EditButtonsInput): Promise<void>;
	deleteMessage(input: DeleteMessageInput): Promise<void>;
}
