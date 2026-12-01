import { fileURLToPath } from "node:url";
import { loadTgMcpConfig } from "./infrastructure/config.ts";
import { createDefaultChatResolver } from "./infrastructure/default-chat.ts";
import { startTelegramMcpServer } from "./infrastructure/mcp-server.ts";
import { createMediaFileProbe } from "./infrastructure/media-file-probe.ts";
import { TgGatewayClient } from "./infrastructure/tg-gateway-client.ts";

const DEFAULT_ENV_FILE = fileURLToPath(new URL("../.env", import.meta.url));

async function main(): Promise<void> {
	const config = loadTgMcpConfig(process.env, DEFAULT_ENV_FILE);
	await startTelegramMcpServer({
		gateway: new TgGatewayClient(config.gatewayUrl),
		chat: createDefaultChatResolver({
			envFile: config.envFile,
			envDefaultChatId: config.defaultChatId,
		}),
		files: createMediaFileProbe(),
	});
}

main().catch((err) => {
	console.error(err instanceof Error ? err.message : String(err));
	process.exit(1);
});
