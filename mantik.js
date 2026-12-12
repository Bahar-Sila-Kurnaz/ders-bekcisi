// Algılama kararları: kameradan bağımsız, test edilebilir saf fonksiyonlar.

// Elin eklem noktalarını çevreleyen kutu (0-1 aralığında), biraz pay eklenmiş.
export function elKutusu(noktalar, pay = 0.04) {
  const xs = noktalar.map((n) => n.x);
  const ys = noktalar.map((n) => n.y);
  return {
    x1: Math.min(...xs) - pay, y1: Math.min(...ys) - pay,
    x2: Math.max(...xs) + pay, y2: Math.max(...ys) + pay,
  };
}

export function kesisiyor(a, b) {
  return a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
}

// Telefon bir elle üst üste geliyorsa "elde" sayılır.
export function telefonElde(telefonlar, eller) {
  return telefonlar.some((t) => eller.some((e) => kesisiyor(t, e)));
}

// elSarti kapalıyken telefonun görünmesi yeter (el kadraj dışında olabilir).
export function yakalandi(telefonlar, eller, elSarti) {
  return elSarti ? telefonElde(telefonlar, eller) : telefonlar.length > 0;
}

// Anlık yanlış algılamalara uyarı vermemek için süre takibi.
export function bekciOlustur({ beklemeMs = 1000, toleransMs = 1500, tekrarMs = 5000 } = {}) {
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
