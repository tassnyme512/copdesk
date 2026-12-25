/** '2026-12-02' devient '02/12/2026'. */
export const afficherDate = (date: string) => date.split('-').reverse().join('/');

/** '2026-12-02T09:15:00' devient '02/12/2026 09:15'. */
export const afficherDateHeure = (date: string) => `${afficherDate(date.slice(0, 10))} ${date.slice(11, 16)}`;
