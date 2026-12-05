# Elçi tanıtım sayfası

Bu klasör bağımsız bir statik sitedir. Elçi'nin kaynak kodu, Node.js, npm kurulumu veya derleme adımı gerekmez. Klasörü tek başına taşıyabilir ya da bir statik web sunucusuna yükleyebilirsiniz.

Yerelde başlatmak için bu klasörde çalıştırın:

```sh
python3 -m http.server 5174 --bind 127.0.0.1
```

`http://localhost:5174/` tanıtım sayfasını açar. **Uygulamayı aç** düğmesi `settings.js` içindeki adrese gider (yerelde `http://localhost:5173/`). Bir sunucuya yayımlarken bu adresi ve JavaScript kapalıyken kullanılan `index.html` içindeki `data-launch` bağlantılarını güncelleyin.

Galerideki altı WebP dosyası, yalnızca demo verileriyle çalışan Elçi istemcisinden alınmış Türkçe ve İngilizce ekran görüntüleridir. `assets/screens/` içinde yer alırlar. Tüm fontlar, marka görselleri ve ikonlar yereldir. Font ve ikon lisansları `assets/fonts/` ve `assets/licenses/` altındadır.
