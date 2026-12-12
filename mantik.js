// Algılama kararları: kameradan bağımsız, test edilebilir saf fonksiyonlar.

// Anlık yanlış algılamalara uyarı vermemek için süre takibi.
export function bekciOlustur({ beklemeMs = 300, toleransMs = 1500, tekrarMs = 5000 } = {}) {
  let baslangic = null, sonGorulme = null, sonUyari = null, sayi = 0, toplamMs = 0, onceki = null;
  return function guncelle(goruldu, simdi) {
    if (goruldu) {
      if (baslangic === null) baslangic = simdi;
      else if (onceki !== null) toplamMs += simdi - onceki;
      sonGorulme = onceki = simdi;
    } else if (sonGorulme !== null && simdi - sonGorulme > toleransMs) {
      baslangic = sonGorulme = sonUyari = onceki = null;
    }
    const aktif = baslangic !== null && sonGorulme - baslangic >= beklemeMs;
    let uyar = false;
    if (aktif && goruldu && (sonUyari === null || simdi - sonUyari >= tekrarMs)) {
      if (sonUyari === null) sayi += 1;
      sonUyari = simdi;
      uyar = true;
    }
    return { aktif, uyar, sayi, toplamMs };
  };
}
