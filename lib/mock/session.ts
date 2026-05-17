/** Mock session cookies for demo auth (no external services). */

export class MockSessionAuth {
  async createSessionCookie(idToken: string, _options?: { expiresIn: number }) {
    const uid = idToken.split("_")[1] || `user_${Date.now()}`;
    return `session_${uid}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  async verifySessionCookie(sessionCookie: string, _checkRevoked?: boolean) {
    const parts = sessionCookie.split("_");
    if (parts.length < 3 || parts[0] !== "session") {
      throw new Error("Invalid session");
    }
    const uid = parts[1];
    if (!uid) throw new Error("Invalid session");
    return { uid };
  }
}
