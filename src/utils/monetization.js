import { API_BASE } from '../config/api';

export function isAdsMode() {
  return localStorage.getItem('ads_enabled') !== '0';
}

export function hasActiveKeeperKey() {
  const until = localStorage.getItem('keeper_key_until');
  return Boolean(until && new Date(until) > new Date());
}

export function getGateBadgeText(cost = 3) {
  if (isAdsMode()) return '🎬 За рекламу';
  if (hasActiveKeeperKey()) return '🗝️ По Ключу';
  return `${cost} 💎`;
}

export async function unlockContentGate({ userId, key, cost = 3, title = 'Открытие свитка', unlockWithAd, onSuccess, onError }) {
  if (isAdsMode()) {
    await unlockWithAd(key, onSuccess);
    return;
  }
  if (hasActiveKeeperKey()) {
    onSuccess?.();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/v1/user/spend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, amount: cost, title, kind: 'oracle_buy' }),
    }).then((r) => r.json());
    if (res?.status === 'ok') {
      window.dispatchEvent(new CustomEvent('user_balance_updated', { detail: { crystals: res.crystals } }));
      onSuccess?.();
    } else {
      onError?.(`Недостаточно кристаллов (нужно ${cost} 💎). Пополни в Профиле.`);
    }
  } catch (e) {
    onError?.('Ошибка соединения при списании кристаллов');
  }
}
