# Ders Bekçisi 👀📵

Ders çalışırken telefonu eline aldığında bilgisayarın kamerasıyla fark edip seni uyaran küçük bir web uygulaması.

## Nasıl çalışır?

1. MediaPipe nesne algılayıcı görüntüde telefonu arar.
2. El algılayıcı ellerin yerini bulur.
3. Telefon yaklaşık 1 saniye boyunca görünürse sesli ve görsel uyarı verir. "Yalnızca telefon elimdeyken uyar" seçilirse telefonun bir elle üst üste gelmesi de gerekir.

Görüntü tarayıcıda işlenir, sunucuya gönderilmez. İlk açılışta kütüphane ve modeller internetten indirilir.

## Çalıştırma

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Sonra tarayıcıda `http://localhost:8000` adresini aç ve kamera iznini ver.

## Test

```bash
npm test
```

## Sınırlamalar

- Işık az olduğunda veya telefon elin içinde büyük ölçüde kapandığında algılayamayabilir.
- Sekme arka plandayken tarayıcı kontrolü yavaşlatabilir.
