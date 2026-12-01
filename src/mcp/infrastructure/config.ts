export const DEFAULT_GATEWAY_URL = "http://127.0.0.1:4000";

export interface TgMcpConfig {
	gatewayUrl: string;
	envFile: string;
	defaultChatId: string | undefined;
}

export function loadTgMcpConfig(
	env: Record<string, string | undefined> = process.env,
	defaultEnvFile = "",
): TgMcpConfig {
	return {
		gatewayUrl: env.TG_GATEWAY_URL?.trim() || DEFAULT_GATEWAY_URL,
		envFile: env.TG_GATEWAY_ENV_FILE?.trim() || defaultEnvFile.trim(),
		defaultChatId: env.TG_DEFAULT_CHAT_ID?.trim() || undefined,
	};
}
