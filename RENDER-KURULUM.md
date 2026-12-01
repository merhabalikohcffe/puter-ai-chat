# Render’da Gemini’yi sunucu tarafında çalıştırma

Bu dal, Gemini anahtarını tarayıcıya veya GitHub’a koymaz. Sunucu anahtarı yalnızca Render ortam değişkeninden okur. Ziyaretçiler anahtar girmez.

1. Render’da **New → Web Service** seç ve `merhabaikofdffffffffffffffff/puter-ai-chat` deposunu bağla.
2. Branch olarak `gemini-webservice` seç.
3. Build Command: `npm install`; Start Command: `npm start`.
4. Service → **Environment** bölümünde `GEMINI_API_KEY` adlı değişken ekle ve Gemini anahtarını **Value** alanına Render panelinde kendin yapıştır. Kaydet ve deploy et. Anahtarı sohbete, HTML’e veya GitHub’a koyma.
5. Deploy başarılı olunca Render’ın verdiği yeni Web Service adresini ziyaret et. Var olan Static Site kendi adresinde kalır; backend gerektiren yeni sürümün URL’si farklı olur.

Sunucu istek başına boyut sınırı, IP başına hız sınırı ve günlük toplam istek sınırı uygular. Bunlar kötüye kullanımı azaltır fakat herkese açık bir AI sitesinde kota tamamen korunamaz; Gemini kullanım kotanı takip et.
