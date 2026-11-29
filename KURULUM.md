# Dr. Elektronik Web Sitesi: Kurulum Rehberi

Kurulum bir kez yapılır. Sonrasında:
- Instagram'a attığınız her post sitede **otomatik** görünür.
- Yeni Google yorumlarınız sitede **otomatik** görünür.
- Telefon, adres, çalışma saatleri, hizmetler, sorular, Google puanı, SEO başlıkları gibi her şeyi
  **www.robotsupurgetamiri.com/admin** adresindeki **yönetim panelinden** kod bilmeden değiştirirsiniz.
  "Yayınla" dediğinizde site 1-2 dakika içinde kendiliğinden güncellenir.

Panel ücretsizdir ve GitHub hesabınızla giriş yapılır.

---

## Adım 1: GitHub'a yükleyin (siteyi saklayan yer)

1. https://github.com/signup adresinden ücretsiz hesap açın.
2. Sağ üstteki **+ → New repository** seçin. Adı: `drelektronik-web`. **Private** seçebilirsiniz. **Create repository**.
3. Açılan sayfada **uploading an existing file** linkine tıklayın.
4. `drelektronik-web` klasörünün **içindeki her şeyi** (klasörler dahil) sürükleyip bırakın, **Commit changes**.
5. `admin/config.yml` dosyasını GitHub'da açın (kalem simgesi). `GITHUB_KULLANICI_ADINIZ` yazan yere kendi
   GitHub kullanıcı adınızı yazın ve kaydedin.

## Adım 2: Netlify'da yayına alın (ücretsiz barındırma)

1. https://app.netlify.com adresine **GitHub ile giriş** yapın.
2. **Add new site → Import an existing project → GitHub** → `drelektronik-web` deposunu seçin.
3. Ayarlar kendiliğinden gelir (`node build.js`, `dist`). **Deploy** deyin.
4. **Domain management → Add a domain** → `www.robotsupurgetamiri.com` yazın.
   Netlify'ın gösterdiği DNS kayıtlarını alan adınızın kayıtlı olduğu yerde (Wix Domains vb.) girin.
5. Yeni site açıldıktan **sonra** Wix'teki eski site aboneliğini kapatabilirsiniz.

## Adım 3: Yönetim panelinin girişini açın (tek seferlik)

1. GitHub'da: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Application name: `Dr Elektronik Panel`
   - Homepage URL: `https://www.robotsupurgetamiri.com`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - **Register** → **Client ID**'yi kopyalayın → **Generate a new client secret** → onu da kopyalayın.
2. Netlify'da: **Site configuration → Access & security → OAuth → Install provider → GitHub**
   ve iki değeri yapıştırın.
3. Artık **www.robotsupurgetamiri.com/admin** adresine girip **GitHub ile giriş** yapabilirsiniz.

---

## Panelde neler var?

| Bölüm | Ne değiştirirsiniz |
|---|---|
| 1. İşletme Bilgileri | Telefon, WhatsApp, adres, e-posta, **çalışma saatleri**, Instagram |
| 2. Google / SEO ve Puan | **Google puanı ve yorum sayısı**, Google'da görünen başlık ve açıklama, paylaşım görseli |
| 3. Ana Sayfa Metinleri | Başlıklar, istasyonlu robot bölümü, hizmetler, markalar, süreç, SSS |
| 4. Instagram ve Google Yorum | Otomatik akış bağlantıları |

İpucu: Ana başlıkta renkli görünmesini istediğiniz kelimeleri `*yıldız*` içine alın.

## Adım 4: Instagram otomatik akışı (ücretsiz, ~5 dk)

1. https://behold.so → ücretsiz hesap → **Connect Instagram** ile @dr.elektronik'i bağlayın
   (hesabın Profesyonel/İşletme hesabı olması gerekir; Instagram Ayarlar → Hesap türü).
2. **New Feed → JSON** → verilen adresi kopyalayın.
3. Panel → **4. Instagram ve Google Yorum** → "Instagram akışı" alanına yapıştırın → **Yayınla**.

## Adım 5: Google yorumları otomatik (ücretsiz, ~5 dk)

1. https://www.trustindex.io → ücretsiz kayıt → **Google** → işletmenizi bulup bağlayın.
2. Bir widget seçin (öneri: Slider, koyu tema). Verilen kod şuna benzer:
   `<script defer async src="https://cdn.trustindex.io/loader.js?a1b2c3d4"></script>`
3. İçindeki adresi (`https://cdn.trustindex.io/loader.js?a1b2c3d4`) panele yapıştırın → **Yayınla**.

## Adım 6: Google'a bildirin

1. https://search.google.com/search-console → alan adınızı ekleyin.
   "HTML etiketi" doğrulamasını seçerseniz kodu panelde **Google Search Console doğrulama kodu** alanına yapıştırın.
2. **Site haritaları** bölümüne `sitemap.xml` yazıp gönderin.
3. Google İşletme Profili'nizde web sitesi olarak `https://www.robotsupurgetamiri.com` yazdığından emin olun.
4. Müşterilerden Google yorumu istemeye devam edin ve Instagram'a düzenli post atın.
   Google sıralamasında en etkili iki şey bunlardır.
