export function isAllowedChat(
	chatId: number | undefined,
	allowedChats: number[],
): boolean {
	if (allowedChats.length === 0) return false;
	return chatId !== undefined && allowedChats.includes(chatId);
}
