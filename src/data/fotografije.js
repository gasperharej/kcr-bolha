// Fotografije testnih oglasov (Unsplash, licenca Unsplash – viri v assets/img/foto/VIRI.md).
// Vite jih ob gradnji vse najde sam, v podatkih pa jih navajamo kar po imenu datoteke.

const DATOTEKE = import.meta.glob('../assets/img/foto/*.webp', { eager: true, import: 'default' });

/** foto('kolo-a', 'kolo-b') → seznam poti do slik; neznano ime takoj sproži napako. */
export function foto(...imena) {
  return imena.map((ime) => {
    const pot = DATOTEKE[`../assets/img/foto/${ime}.webp`];
    if (!pot) throw new Error(`Fotografija »${ime}« ne obstaja v src/assets/img/foto/`);
    return pot;
  });
}
