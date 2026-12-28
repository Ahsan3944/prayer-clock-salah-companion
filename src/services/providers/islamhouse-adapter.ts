import { APP_CONFIG } from '../../config/app-config';

export interface IslamHouseAvailabilityStatus {
  available: boolean;
  checkedUrl: string;
  lastCheckedDate: string;
  statusNote: string;
  officialWebsiteUrl: string;
}

/**
 * Live check on 2026-12-28 showed https://api.islamhouse.com/v1/ returned HTTP 404 (HTML).
 * Rather than fabricating items or scraping unofficial pages, we honestly report
 * availability and link users to the official IslamHouse.com website.
 */
export function getIslamHouseStatus(): IslamHouseAvailabilityStatus {
  return {
    available: false,
    checkedUrl: APP_CONFIG.apis.islamHouseBaseUrl,
    lastCheckedDate: '2026-12-28',
    statusNote: 'API endpoint returned HTTP 404 during verification. Disabled pending official API key/endpoint access and redistribution review.',
    officialWebsiteUrl: APP_CONFIG.officialLinks.islamHouse,
  };
}
