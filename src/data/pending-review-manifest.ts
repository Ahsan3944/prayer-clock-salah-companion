import { PendingReviewManifestItem } from '../types';

/**
 * Internal editorial queue of requested Dua/Adhkar items awaiting qualified
 * scholarly verification of Arabic text, exact numbering, and multilingual translation.
 * NOT rendered as fake published entries in the app UI.
 */
export const PENDING_REVIEW_MANIFEST: PendingReviewManifestItem[] = [
  {
    id: 'pending_crossing_bridge',
    topic: 'Crossing a bridge',
    categoryId: 'travel',
    suggestedReference: 'General travel remembrance (no specific canonical bridge-only Dua verified)',
    reason: 'Must verify no unauthentic/weak narration is presented as a specific Prophetic Dua for bridges.',
    status: 'pending_review',
  },
  {
    id: 'pending_ghusl_specific',
    topic: 'Taking a bath / Ghusl',
    categoryId: 'purification',
    suggestedReference: 'Bismillah before Ghusl; post-purification testimony per Muslim 234a',
    reason: 'Confirm scholarly note explaining no separate long bath-specific Dua is established in Sahihayn.',
    status: 'pending_review',
  },
  {
    id: 'pending_miswak_specific',
    topic: 'Using the Miswak',
    categoryId: 'purification',
    suggestedReference: 'Sahih al-Bukhari 887 (virtue of Miswak); no separate verified wording before brushing',
    reason: 'Reviewed in Learn tab as C (narrated practice); awaiting scholarly decision if added as Dhikr card.',
    status: 'pending_review',
  },
  {
    id: 'pending_ascending_descending',
    topic: 'Ascending (Allahu Akbar) & Descending (SubhanAllah)',
    categoryId: 'travel',
    suggestedReference: 'Sahih al-Bukhari 2993',
    reason: 'Currently summarized in Learn tab; pending full 5-language verified entry.',
    status: 'pending_review',
  },
  {
    id: 'pending_morning_evening_full_set',
    topic: 'Extended Hisn al-Muslim Morning & Evening Adhkar (35+ items)',
    categoryId: 'morning_evening',
    suggestedReference: 'Ayatul Kursi, Mu‘awwidhat, Asbahna wa Asbahal-Mulk, Allahumma Bika Asbahna, etc.',
    reason: 'Full verbatim Arabic & 5-language translations require scholarly line-by-line review before bundling.',
    status: 'pending_review',
  },
  {
    id: 'pending_sleep_quran_recitations',
    topic: 'Full Bedtime Quran Recitations (3 Quls, Ayatul Kursi, Al-Baqarah 2:285-286)',
    categoryId: 'sleep_waking',
    suggestedReference: 'Sahih al-Bukhari 5017, 5009, 2311',
    reason: 'Link directly into the Quran Reader rather than duplicating full Surah texts statically.',
    status: 'pending_review',
  },
  {
    id: 'pending_thunder_wind_new_moon',
    topic: 'Thunder, wind, and sighting the new crescent',
    categoryId: 'weather_seasons',
    suggestedReference: "Muwatta Malik; Jami' at-Tirmidhi 3451; Sahih Muslim 899",
    reason: 'Pending Arabic diacritic and multi-language translation verification.',
    status: 'pending_review',
  },
  {
    id: 'pending_janazah_supplication',
    topic: 'Full Funeral Prayer (Janazah) supplication',
    categoryId: 'funeral_graveyard',
    suggestedReference: 'Sahih Muslim 963a',
    reason: 'Longer wording requires careful diacritic and 5-language review.',
    status: 'pending_review',
  },
];
