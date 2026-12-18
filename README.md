# Muhsin Academy — Çok Dilli Online Okul & Canlı Ders Platformu

**Muhsin Academy**, *El-Arabiyyetü Beyne Yedeyk* ve *İslami Bilimler* müfredatı için geliştirilmiş; **tanıtım ana sayfası**, **5 dil desteği (`tr`, `ar` RTL, `uz`, `ru`, `en`)**, **önceden kayıtlı video dersler**, **LiveKit canlı sınıflar**, **ayrı rol portalları** ve **ödeme/üyelik erişim kontrolü** sunan tam kapsamlı Next.js App Router platformudur.

## Çok Dilli Mimari (5 Dil + RTL)

Tüm platform (`/` tanıtım sayfası, öğrenci/eğitmen/yönetici portalları ve LiveKit canlı ders sınıfı) şu dilleri anlık olarak destekler:
* **Türkçe (`tr`)**
* **العربية (`ar`)** — Otomatik tam **RTL (`dir="rtl"`)** sayfa düzeni
* **Oʻzbekcha (`uz`)**
* **Русский (`ru`)**
* **English (`en`)**

Dil tercihi tarayıcıda (`localStorage`) saklanır ve `LanguageSwitcher` ile tek tıkla değiştirilir.

## Sayfalar ve Gizli Portal Adresleri

* **Akademi Tanıtım Ana Sayfası:** `/`
  * Akademi hakkında bilgi, etkileşimli görsel "Nasıl Kullanılır?" turu, paket/ücretlendirme detayları, katılım şartları/kuralları ve Öğrenci Portalına yönlendirme butonları yer alır (öğretmen ve yönetici bağlantıları gösterilmez).
* **Öğrenci Portalı:** `/ogrenci` (kayıt sekmesi için `/ogrenci?tab=register`)
  * Öğrenci girişi ve yeni öğrenci kaydı içerir.
  * Ödemesi aktif olmayan öğrenciler ders içeriklerine ve canlı sınıflara erişemez; doğrudan **Ödeme / Aktivasyon Ekranı** ile karşılaşır.
* **Eğitmen Portalı (Gizli Adres):** `/egitmen-portali`
  * Yalnızca `teacher` (veya `admin`) rolündeki kullanıcılar giriş yapabilir.
  * Canlı ders oturumu açma, LiveKit odası oluşturma/bağlama, yoklama alma ve öğrenci ödevlerini puanlama işlemlerini içerir.
* **Yönetim Merkezi (Gizli Adres):** `/yonetim-merkezi`
  * Yalnızca `admin` rolündeki kullanıcılar giriş yapabilir.
  * Havale/EFT ödeme bildirimlerini onaylama/reddetme, öğrenci erişimini açma/kapatma, yeni öğrenci/eğitmen ekleme ve kayıtlı müfredata yeni ders yayınlama işlemlerini içerir.

## Örnek Test Hesapları

> Uygulama ilk çalıştırıldığında `data/muhsin-academy-db.json` veritabanını bu hesaplarla otomatik oluşturur:

| Rol | E-posta | Şifre | Durum |
| :--- | :--- | :--- | :--- |
| Öğrenci (Tam Paket) | `ahmet@muhsin.edu` | `Ogrenci123!` | Ödendi · Canlı + Kayıtlı Ders |
| Öğrenci (Kayıtlı Paket) | `zeynep@muhsin.edu` | `Ogrenci123!` | Ödendi · Sadece Kayıtlı Ders |
| Öğrenci (Ödemesiz) | `omer@muhsin.edu` | `Ogrenci123!` | Ödeme Bekliyor (Paywall görür) |
| Eğitmen | `fatih@muhsin.edu` | `Ogretmen123!` | `/egitmen-portali` |
| Yönetici | `admin@muhsin.edu` | `Yonetici123!` | `/yonetim-merkezi` |

## Ücretlendirme ve Ödeme Akışı

1. **Ödeme Yapmamış Öğrenci (`paymentStatus !== 'paid'`):** Tüm ders, PDF notu, ilerleme ve canlı oda API'leri sunucu tarafında `403` ile korunur. Öğrenci giriş yaptığında **Kayıtlı Ders Paketi (₺1.250/ay)** veya **Tam Akademi (₺2.500/ay)** seçebilir.
2. **Havale / EFT Bildirimi:** Öğrenci dekont notuyla bildirim gönderir → talep **Yönetim Merkezi**ne düşer → yönetici tek tıkla **"Onayla ve Erişimi Aç"** dediğinde öğrencinin hesabı anında açılır.
3. **Test Ödemesi (Sandbox):** Ödeme entegrasyonunu (iyzico / Stripe) bağlamadan önce tüm akışı anında test etmek için anında onaylama seçeneği sunar.

## LiveKit Canlı Ders Kurulumu

### 1. Yerel Geliştirme (Kartsız, Ücretsiz)
1. LiveKit sunucusunu başlatın:
   ```bash
   livekit-server --dev --bind 127.0.0.1
   ```
2. `.env.local` içinde varsayılan yerel anahtarlar hazırdır:
   ```env
   LIVEKIT_URL=ws://127.0.0.1:7880
   LIVEKIT_API_KEY=devkey
   LIVEKIT_API_SECRET=secret
   ```

### 2. LiveKit Cloud (Kredi Kartsız Ücretsiz Build Planı) veya Kendi VPS Sunucunuz
* [cloud.livekit.io](https://cloud.livekit.io) üzerinden ücretsiz proje oluşturduğunuzda (veya kendi VPS'inize LiveKit kurduğunuzda) yalnızca `.env.local` dosyasındaki `LIVEKIT_URL`, `LIVEKIT_API_KEY` ve `LIVEKIT_API_SECRET` değerlerini güncellemeniz yeterlidir — **hiçbir kod değişikliği gerekmez.**
