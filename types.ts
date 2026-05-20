/** * Existing Assistance Request Data Structure
 */
export interface AssistanceRequest {
  id: number;
  text: string;
  status: "pending" | "in_progress" | "resolved";
  created_at: string;
}

/** * NEW: Chat Message Data Structure
 */
export interface ChatMessage {
  id: number;
  username: string;
  message_text: string;
  created_at: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: string;
}

export const REQUEST_MAX_LENGTH = 500;
export const MESSAGE_MAX_LENGTH = 200;

/** Validates assistance requests */
export function validateRequest(input: unknown): ValidationResult {
  if (typeof input !== "string") {
    return { valid: false, error: "Request must be a string." };
  }
  const trimmed = input.trim();
  if (trimmed.length < 1) {
    return { valid: false, error: "Request cannot be empty." };
  }
  if (trimmed.length > REQUEST_MAX_LENGTH) {
    return { valid: false, error: `Too long (max ${REQUEST_MAX_LENGTH}).` };
  }
  return { valid: true, sanitized: trimmed };
}

/** NEW: Validates chat messages and usernames */
export function validateChatMessage(
  username: unknown,
  message: unknown,
): ValidationResult {
  if (typeof username !== "string" || typeof message !== "string") {
    return { valid: false, error: "Username and message must be text." };
  }
  const uTrim = username.trim();
  const mTrim = message.trim();

  if (uTrim.length < 1) {
    return { valid: false, error: "Username cannot be empty." };
  }
  if (mTrim.length < 1) {
    return { valid: false, error: "Message cannot be empty." };
  }
  if (mTrim.length > MESSAGE_MAX_LENGTH) {
    return { valid: false, error: "Message is too long." };
  }

  return { valid: true, sanitized: mTrim };
}