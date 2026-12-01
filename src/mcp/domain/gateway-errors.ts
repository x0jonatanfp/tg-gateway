export class GatewayUnavailableError extends Error {
	constructor() {
		super("tg-gateway caído o sin respuesta");
		this.name = "GatewayUnavailableError";
	}
}

export class TelegramRejectedError extends Error {
	constructor() {
		super("Telegram rechazó la operación");
		this.name = "TelegramRejectedError";
	}
}

export class GatewayUnexpectedResponseError extends Error {
	readonly status?: number;

	constructor(status?: number) {
		super(
			status === undefined
				? "respuesta inesperada de tg-gateway"
				: `tg-gateway HTTP ${status}`,
		);
		this.name = "GatewayUnexpectedResponseError";
		this.status = status;
	}
}
