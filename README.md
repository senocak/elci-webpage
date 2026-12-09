# Elçi

<p align="right"><a href="./README.md">Türkçe</a> | <a href="./README.en.md">English</a></p>

<div align="center">
  <p><strong>API işlerinize açık, sade bir çalışma alanı.</strong><br>HTTP, GraphQL ve gRPC isteklerini gönderin; koleksiyonları, ortamları ve yanıtları tek yerde yönetin.</p>
  <p><code>Open source</code> &nbsp;·&nbsp; <code>MIT</code> &nbsp;·&nbsp; <code>Web · macOS · Windows</code></p>
  <p><a href="#ekranlar">Ürün ekranlarını keşfet ↓</a> &nbsp;·&nbsp; <a href="#hizli-baslangic">Demoyu çalıştır →</a></p>
</div>

<h2 id="ekranlar">Ekranlardan keşif</h2>

İstekten yanıta, günlük API akışınız için Elçi’ye bir göz atın.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="./assets/screens/request-tr.webp"><img src="./assets/screens/request-tr.webp" alt="Elçi istek çalışma alanı: HTTP isteği oluşturma ve yanıtı inceleme" width="100%"></a><br>
      <strong>01 · İstek çalışma alanı</strong><br>
      <sub>İsteği oluşturun, gönderin ve yanıtı aynı yerde inceleyin.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="./assets/screens/collections-tr.webp"><img src="./assets/screens/collections-tr.webp" alt="Elçi koleksiyon ağacı ve kayıtlı API istekleri" width="100%"></a><br>
      <strong>02 · Koleksiyonlar</strong><br>
      <sub>İstekleri projelere göre düzenleyin, ihtiyaç duyduğunuzu hızla bulun.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="./assets/screens/environment-tr.webp"><img src="./assets/screens/environment-tr.webp" alt="Elçi ortam değişkenlerini yönetme ekranı" width="100%"></a><br>
      <strong>03 · Ortam değişkenleri</strong><br>
      <sub>Yerel değerleri yönetin ve isteklerinizde yeniden kullanın.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="./assets/screens/tests-tr.webp"><img src="./assets/screens/tests-tr.webp" alt="Elçi API yanıt doğrulama testleri" width="100%"></a><br>
      <strong>04 · Yanıt testleri</strong><br>
      <sub>Yanıt doğrulamalarını çalıştırın, sonuçları isteğin yanında görün.</sub>
    </td>
  </tr>
</table>

<p align="center"><sub>Bu seçki başlangıç noktası: tanıtım sayfasındaki görsel tur, 17 özelliğin Türkçe ve İngilizce ekranlarını gösterir.</sub></p>

<h2 id="hizli-baslangic">Hızlı başlangıç</h2>

Bu depo bağımsız, derleme gerektirmeyen statik tanıtım sitesi ve etkileşimli demo içerir. Node.js veya npm kurmadan yerelde açabilirsiniz:

```sh
python3 -m http.server 5174 --bind 127.0.0.1
```

Ardından `http://localhost:5174/` adresini açın. **Demoyu Dene**, sayfadaki canlı demo bölümünü açar; ayrı bir uygulama sunucusu gerekmez.

### Docker ile çalıştırma

İlk kurulumda `elci-webpage` dizininde imajı oluşturun ve konteyneri başlatın:

```sh
docker build -t elci-webpage:local .
docker run -d --name elci-webpage -p 127.0.0.1:5175:80 elci-webpage:local
```

[Ana sayfayı](http://localhost:5175/) veya [etkileşimli demoyu](http://localhost:5175/elci-demo.html) açın.

Konteyneri bir kez oluşturduktan sonra durdurmak için `docker stop elci-webpage`, tekrar başlatmak için `docker start elci-webpage` kullanın.

### Demo hakkında

Demo, Elçi istemcisinin gerçek bileşenlerini ve stillerini kullanır. `Dispatch API` koleksiyonunda teslimat sorgulama, listeleme, oluşturma, güncelleme ve silme örnekleri bulunur; istek gönderme ve yanıt testleri çalışır. `https://dispatch.example/v1/deliveries` yanıtları yerel örnek verilerden üretilir, harici servislere istek gönderilmez. İstekler, ortamlar ve geçmiş geçici bellekte tutulur; **Demoyu sıfırla** temiz bir oturum açar.

### Geliştiriciler için

Galeri, `src/data/screenshots.js` içindeki yapılandırmadan 17 özelliği dinamik olarak üretir. Türkçe ve İngilizce görseller `assets/screens/` içindeki yerel WebP dosyalarıdır. Fontlar, marka görselleri ve ikonlar da yereldir; ilgili lisanslar `assets/fonts/` ve `assets/licenses/` altındadır.

Demo paketini yeni bir Elçi sürümünden yeniden üretmek için Elçi kaynak kodu checkout’u ve orada `npm ci` ile kurulmuş bağımlılıklar gerekir:

```sh
node demo-src/build.mjs /tam/yol/posman/elci
```

Üretilen `assets/demo/` dosyaları statik siteyle birlikte dağıtılır. Derleme geçici bir dizinde yapılır, Elçi kaynaklarını değiştirmez ve kaynak haritası içermez. Üçüncü taraf lisansları `assets/demo/licenses.md` altındadır.
