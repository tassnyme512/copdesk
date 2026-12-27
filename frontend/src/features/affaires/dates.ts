/** '2026-12-02' devient '02/12/2026'. */
export const afficherDate = (date: string) => date.split('-').reverse().join('/');
