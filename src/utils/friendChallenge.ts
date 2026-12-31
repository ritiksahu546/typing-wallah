// Friend challenge links: a score shared as URL params only — no backend,
// no account, no stored data. The receiving page shows a "beat this score"
// banner; the score is a practice target, never a verified ranking.
export interface FriendChallenge {
  netWpm: number;
  accuracy: number | null;
}

export function buildFriendChallengeQuery(netWpm: number, accuracy: number): string {
  const wpm = Math.round(Math.min(300, Math.max(1, netWpm)));
  const acc = Math.round(Math.min(100, Math.max(0, accuracy)));
  return `?beat=${wpm}&acc=${acc}`;
}

export function parseFriendChallenge(search: string): FriendChallenge | null {
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const raw = params.get('beat');
    if (!raw) return null;
    const netWpm = Number(raw);
    if (!Number.isFinite(netWpm) || netWpm < 1 || netWpm > 300) return null;
    const accRaw = params.get('acc');
    const acc = accRaw == null ? null : Number(accRaw);
    return {
      netWpm: Math.round(netWpm),
      accuracy: acc != null && Number.isFinite(acc) && acc >= 0 && acc <= 100 ? Math.round(acc) : null,
    };
  } catch {
    return null;
  }
}
