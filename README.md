# Elçi tanıtım sayfası

Bu klasör bağımsız bir statik sitedir. Elçi'nin kaynak kodu, Node.js, npm kurulumu veya derleme adımı gerekmez. Klasörü tek başına taşıyabilir ya da bir statik web sunucusuna yükleyebilirsiniz.

Yerelde başlatmak için bu klasörde çalıştırın:

```sh
python3 -m http.server 5174 --bind 127.0.0.1
```

`http://localhost:5174/` tanıtım sayfasını açar. **Demoyu Dene** ziyaretçiyi aynı sayfadaki `#live-demo` bölümüne götürür. `settings.js` içindeki göreli adres, `elci-demo.html` dosyasını bölüm görünür olduğunda iframe içinde açar. Ayrı bir uygulama sunucusu gerekmez.

### Etkileşimli demo

Demo, Elçi istemcisinin gerçek bileşenlerini ve stillerini kullanır. `Dispatch API` koleksiyonunda teslimat sorgulama, listeleme, oluşturma, güncelleme ve silme örnekleri vardır. `Gönder` ve yanıt testleri çalışır. `https://dispatch.example/v1/deliveries` için yanıtlar yerel örnek verilerden üretilir; harici servislere istek gönderilmez. İstekler, ortamlar ve geçmiş geçici bellekte tutulur. **Demoyu sıfırla** temiz bir oturum açar.

Üretilen `assets/demo/` dosyaları statik siteyle birlikte dağıtılır. Yalnızca demo paketini yeni bir Elçi sürümünden yeniden üretmek isteyen geliştiriciler için, bu dizinde:

```sh
node demo-src/build.mjs /tam/yol/posman/elci
```

Bunun için Elçi checkout’unda `npm ci` ile kurulmuş bağımlılıklar gerekir. Derleme geçici bir dizinde yapılır; Elçi kaynakları değiştirilmez. Paket kaynak haritası içermez. Üçüncü taraf lisansları `assets/demo/licenses.md` altındadır.

Galeri, `src/data/screenshots.js` içindeki JSDoc tür açıklamalı yapılandırmadan 17 özelliği ve her özelliğin Türkçe/İngilizce ekranını dinamik olarak sunar. Görseller `assets/screens/` içindeki yerel WebP dosyalarıdır. Tüm fontlar, marka görselleri ve ikonlar yereldir; font ve ikon lisansları `assets/fonts/` ve `assets/licenses/` altındadır.
