const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const reply = (status, error) => new Response(JSON.stringify(error ? { error } : { deleted: true }), { status, headers });

export function createDeleteAccountHandler({ authenticate, deleteUser, now = Date.now }) {
  return async (request) => {
    if (request.method !== 'POST') return reply(405, 'Method not allowed');
    const bearer = request.headers.get('authorization');
    if (!bearer?.startsWith('Bearer ') || !bearer.slice(7).trim()) return reply(401, 'Sign in to continue');
    let body;
    try { body = await request.json(); } catch { return reply(400, 'Invalid request'); }
    if (body?.confirmation !== 'DELETE') return reply(400, 'Deletion confirmation required');
    try {
      const user = await authenticate(bearer.slice(7));
      if (!user?.id) return reply(401, 'Sign in to continue');
      const signedInAt = Date.parse(user.last_sign_in_at || '');
      const age = now() - signedInAt;
      if (!Number.isFinite(signedInAt) || age < -60_000 || age > 10 * 60_000) {
        return reply(403, 'For your security, sign out and sign in again before deleting your account.');
      }
      // The target always comes from verified authentication, never the request body.
      const result = await deleteUser(user.id);
      if (result?.error) return reply(503, 'Deletion could not be completed. Please try again or contact support.');
      return reply(200);
    } catch {
      return reply(503, 'Deletion could not be completed. Please try again or contact support.');
    }
  };
}
