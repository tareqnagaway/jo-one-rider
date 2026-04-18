/** تقدير أجرة من إعدادات السيرفر (دينار أردني) — نهار/ليل حسب الساعة المحلية */
export type FareSettingsRow = {
  currency: string;
  day_opening_fare: number;
  day_price_per_km: number;
  night_opening_fare: number;
  night_price_per_km: number;
  night_start_hour: number;
  night_end_hour: number;
};

export function isNightHour(
  hour: number,
  start: number,
  end: number
): boolean {
  if (start === end) return false;
  if (start > end) {
    return hour >= start || hour < end;
  }
  return hour >= start && hour < end;
}

export function estimateFareJod(
  distanceKm: number,
  settings: FareSettingsRow,
  when: Date = new Date()
): { subtotal: number; isNight: boolean; opening: number; perKm: number } {
  const hour = when.getHours();
  const night = isNightHour(
    hour,
    settings.night_start_hour,
    settings.night_end_hour
  );
  const opening = night
    ? Number(settings.night_opening_fare)
    : Number(settings.day_opening_fare);
  const perKm = night
    ? Number(settings.night_price_per_km)
    : Number(settings.day_price_per_km);
  const d = Math.max(0, distanceKm);
  const subtotal = opening + d * perKm;
  return {
    subtotal: Math.round(subtotal * 1000) / 1000,
    isNight: night,
    opening,
    perKm,
  };
}
