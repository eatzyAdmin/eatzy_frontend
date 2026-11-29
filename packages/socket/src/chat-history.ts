type Message = { id: string; text: string; timestamp: string; isMe: boolean };

/** Preserve frames received while a history request was in flight, matching each saved row once. */
export function mergeChatHistory<T extends Message>(history: T[], current: T[], idsAtRequest: Set<string>): T[] {
  const matched = new Set<number>();
  const tail = current.filter(message => {
    if (idsAtRequest.has(message.id)) return false;
    // The server currently timestamps persistence and notification separately.
    const index = history.findIndex((saved, i) => !matched.has(i) && saved.isMe === message.isMe &&
      saved.text === message.text && Math.abs(Date.parse(saved.timestamp) - Date.parse(message.timestamp)) < 3000);
    if (index < 0) return true;
    matched.add(index);
    return false;
  });
  return [...history, ...tail];
}
