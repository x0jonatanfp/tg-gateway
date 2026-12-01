export interface ChatResolver {
	resolve(explicitChat?: string): string;
}

export class ChatResolutionError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ChatResolutionError";
	}
}
