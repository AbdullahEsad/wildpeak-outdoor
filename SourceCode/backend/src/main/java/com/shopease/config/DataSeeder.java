package com.shopease.config;

import com.shopease.entity.Product;
import com.shopease.entity.Role;
import com.shopease.entity.User;
import com.shopease.repository.ProductRepository;
import com.shopease.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * İlk çalıştırmada bir yönetici, bir demo müşteri ve WildPeak Outdoor kamp kataloğunu (34 ürün) oluşturur.
 * Veritabanında eski (örnek) ürünler varsa onları silmeden gizler (active=false); böylece eski siparişler bozulmaz.
 * Katalog zaten yüklüyse hiçbir şey yapmaz.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    /** Ürün görselleri frontend/public/images klasöründedir (Gemini ile üretildi). */
    private static final Map<String, String> PRODUCT_IMAGES = Map.ofEntries(
            Map.entry("NordPeak 2 Kişilik 3 Mevsim Dome Çadır", "/images/nordpeak-2-kisilik-dome-cadir.jpg"),
            Map.entry("VadiPro 3 Kişilik Otomatik Kurulum Çadır", "/images/vadipro-3-kisilik-otomatik-cadir.jpg"),
            Map.entry("AlpinGuard 2 Kişilik 4 Mevsim Kar Etekli Çadır", "/images/alpinguard-2-kisilik-4-mevsim-cadir.jpg"),
            Map.entry("Tundra 4 Kişilik Geniş Verandalı Aile Çadırı", "/images/tundra-4-kisilik-aile-cadiri.jpg"),
            Map.entry("UltraLite 1 Kişilik Solo Trekking Çadırı", "/images/ultralite-1-kisilik-trekking-cadiri.jpg"),
            Map.entry("ThermoRest 0°C Mumya Tipi Uyku Tulumu", "/images/thermorest-mumya-uyku-tulumu.jpg"),
            Map.entry("SummerBreeze 10°C Zarf Tipi Uyku Tulumu", "/images/summerbreeze-zarf-uyku-tulumu.jpg"),
            Map.entry("AirCloud Ultralight Şişme Kamp Matı (R-3.2)", "/images/aircloud-sisme-kamp-mati.jpg"),
            Map.entry("FoldCore Akordeon Kapalı Hücre Köpük Mat", "/images/foldcore-kopuk-mat.jpg"),
            Map.entry("CloudNeck Ergonomik Şişme Kamp Yastığı", "/images/cloudneck-kamp-yastigi.jpg"),
            Map.entry("MicroFlame Katlanır Vidalı Kamp Ocağı", "/images/microflame-katlanir-kamp-ocagi.jpg"),
            Map.entry("ChefCamp Portatif Çantalı Kamp Ocağı", "/images/chefcamp-portatif-kamp-ocagi.jpg"),
            Map.entry("Vidalı 4 Mevsim Kamp Gaz Kartuşu (450 gr)", "/images/4-mevsim-gaz-kartusu-450g.jpg"),
            Map.entry("ArcticKeep 1.2 Litre Vakumlu Çelik Termos", "/images/arctickeep-celik-termos.jpg"),
            Map.entry("TrailCook 2 Kişilik Katlanır Tencere & Kupa Seti", "/images/trailcook-tencere-kupa-seti.jpg"),
            Map.entry("BaseCamp Yüksek Sırtlı Katlanır Kamp Sandalyesi", "/images/basecamp-katlanir-kamp-sandalyesi.jpg"),
            Map.entry("FeatherSit Ultra Hafif Alüminyum Kamp Sandalyesi", "/images/feathersit-ultra-hafif-sandalye.jpg"),
            Map.entry("RollTop Alüminyum Katlanır Kamp Masası", "/images/rolltop-katlanir-kamp-masasi.jpg"),
            Map.entry("SkySway Çift Kişilik Paraşüt Kumaş Hamak", "/images/skysway-cift-kisilik-hamak.jpg"),
            Map.entry("CampCot Katlanır Alüminyum Kamp Yatağı", "/images/campcot-katlanir-kamp-yatagi.jpg"),
            Map.entry("LumenTrail 450 Lümen Şarjlı Kafa Lambası", "/images/lumentrail-kafa-lambasi.jpg"),
            Map.entry("GlowTent Dimmerli Çadır İçi Kamp Feneri", "/images/glowtent-kamp-feneri.jpg"),
            Map.entry("SunVolt 20.000 mAh Solar Destekli Powerbank", "/images/sunvolt-solar-powerbank.jpg"),
            Map.entry("FoldSolar 40W Katlanır Güneş Paneli", "/images/foldsolar-gunes-paneli.jpg"),
            Map.entry("RetroCamp 10 Metre USB Şerit Kamp Işığı", "/images/retrocamp-serit-kamp-isigi.jpg"),
            Map.entry("SummitPack 60+10L Trekking Sırt Çantası", "/images/summitpack-trekking-sirt-cantasi.jpg"),
            Map.entry("DryShield 20 Litre Su Geçirmez Kuru Torba", "/images/dryshield-su-gecirmez-torba.jpg"),
            Map.entry("MultiCraft 14 Fonksiyonlu Paslanmaz Çok Amaçlı Alet", "/images/multicraft-cok-amacli-alet.jpg"),
            Map.entry("TrailGrip Teleskopik Trekking Batonu (Çift)", "/images/trailgrip-trekking-batonu.jpg"),
            Map.entry("TimberEdge Fiberglas Saplı Kamp Baltası", "/images/timberedge-kamp-baltasi.jpg"),
            Map.entry("İlk Adım 2 Kişilik Başlangıç Kamp Seti", "/images/ilk-adim-baslangic-kamp-seti.jpg"),
            Map.entry("Konfor Serisi 2 Kişilik Çift Kamp Seti", "/images/konfor-serisi-cift-kamp-seti.jpg"),
            Map.entry("Solo Trekking & Hafif Kamp Paketi", "/images/solo-trekking-hafif-kamp-paketi.jpg"),
            Map.entry("Kamp Mutfağı & Keyif Seti", "/images/kamp-mutfagi-keyif-seti.jpg")
    );

    /** Bu ürün varsa kamp kataloğu zaten yüklenmiş demektir. */
    private static final String CATALOG_MARKER = "NordPeak 2 Kişilik 3 Mevsim Dome Çadır";

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean enabled;
    @Value("${app.seed.admin-email}")
    private String adminEmail;
    @Value("${app.seed.admin-password}")
    private String adminPassword;
    @Value("${app.seed.user-email}")
    private String userEmail;
    @Value("${app.seed.user-password}")
    private String userPassword;

    public DataSeeder(UserRepository userRepository, ProductRepository productRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        if (!userRepository.existsByEmail(adminEmail)) {
            userRepository.save(new User("Mağaza Yöneticisi", adminEmail, passwordEncoder.encode(adminPassword), Role.ADMIN));
        }
        if (!userRepository.existsByEmail(userEmail)) {
            userRepository.save(new User("Demo Müşteri", userEmail, passwordEncoder.encode(userPassword), Role.USER));
        }
        if (!productRepository.existsByName(CATALOG_MARKER)) {
            // Eski örnek ürünleri sil(me), sadece gizle.
            List<Product> old = productRepository.findByActiveTrueOrderByIdDesc();
            old.forEach(p -> p.setActive(false));
            productRepository.saveAll(old);
            seedCatalog();
        } else {
            backfillImages();
        }
    }

    /** Katalog daha önce görselsiz yüklendiyse, görseli olan ürünlerin imageUrl alanını doldurur. */
    private void backfillImages() {
        List<Product> missing = productRepository.findByActiveTrueOrderByIdDesc().stream()
                .filter(p -> (p.getImageUrl() == null || p.getImageUrl().isBlank()) && PRODUCT_IMAGES.containsKey(p.getName()))
                .toList();
        missing.forEach(p -> p.setImageUrl(PRODUCT_IMAGES.get(p.getName())));
        if (!missing.isEmpty()) {
            productRepository.saveAll(missing);
        }
    }

    private void seedCatalog() {
            seedProduct("NordPeak 2 Kişilik 3 Mevsim Dome Çadır",
                    "3000 mm su geçirmezlik değerine sahip çift tenteli yapısıyla ilkbahar, yaz ve sonbahar kamplarına uygundur. Fiberglas polleri sayesinde tek kişiyle yaklaşık 5 dakikada kurulabilir, toplam ağırlığı 2,8 kg'dır.",
                    "4250", 14, "Çadırlar");
            seedProduct("VadiPro 3 Kişilik Otomatik Kurulum Çadır",
                    "Şemsiye mekanizmalı iskeletiyle hızlıca açılan pratik aile ve arkadaş grubu çadırıdır. Çift kapılı sineklikli havalandırma pencereleri ve 2000 mm su sütunu koruması bulunur.",
                    "5600", 22, "Çadırlar");
            seedProduct("AlpinGuard 2 Kişilik 4 Mevsim Kar Etekli Çadır",
                    "Rüzgarlı ve soğuk yüksek irtifa koşulları için alüminyum poller ve kar etekleriyle güçlendirilmiştir. 5000 mm dış tente su geçirmezliği ve geniş bagaj girişi sunar.",
                    "11900", 6, "Çadırlar");
            seedProduct("Tundra 4 Kişilik Geniş Verandalı Aile Çadırı",
                    "185 cm iç yüksekliğiyle çadır içinde rahat hareket imkanı veren geniş hacimli kamp çadırıdır. Ön tente gölgeliği, iç saklama cepleri ve kablo geçiş fermuarı içerir.",
                    "9400", 9, "Çadırlar");
            seedProduct("UltraLite 1 Kişilik Solo Trekking Çadırı",
                    "Uzun yürüyüşler ve bisiklet kampları için yalnızca 1,45 kg ağırlığında tasarlanmış kompakt çadırdır. Çantada az yer kaplar ve 4000 mm zemin su yalıtımı sağlar.",
                    "6800", 11, "Çadırlar");
            seedProduct("ThermoRest 0°C Mumya Tipi Uyku Tulumu",
                    "0°C konfor ve -5°C limit sıcaklık değerine sahip elyaf dolgulu 3 mevsim uyku tulumudur. Rüzgar kesici yaka bandı, çift yönlü fermuarı ve sıkıştırma çantasıyla birlikte gelir.",
                    "3150", 30, "Uyku Sistemleri");
            seedProduct("SummerBreeze 10°C Zarf Tipi Uyku Tulumu",
                    "Yaz kampları ve ılıman bölgeler için nefes alabilen pamuk-polyester astarlı hafif uyku tulumudur. Fermuarı tamamen açılarak 190x150 cm ölçüsünde yorgan olarak kullanılabilir.",
                    "1650", 45, "Uyku Sistemleri");
            seedProduct("AirCloud Ultralight Şişme Kamp Matı (R-3.2)",
                    "6 cm kalınlığındaki petek hava kanalları sayesinde zeminden gelen soğuğu azaltır ve yan yatışta destek sağlar. Pompa torbası dahildir ve katlandığında 1 litrelik matara boyutuna iner.",
                    "2450", 18, "Uyku Sistemleri");
            seedProduct("FoldCore Akordeon Kapalı Hücre Köpük Mat",
                    "Şişirme gerektirmeyen, delinmeye karşı dayanıklı ve alüminyum folyo kaplamalı katlanabilir zemin matıdır. Şişme matın altına ek yalıtım olarak veya oturma minderi şeklinde kullanılabilir.",
                    "890", 60, "Uyku Sistemleri");
            seedProduct("CloudNeck Ergonomik Şişme Kamp Yastığı",
                    "Boyun kıvrımını destekleyen ergonomik formu ve çıkarılıp yıkanabilen yumuşak mikrofiber kılıfıyla konfor sunar. Tek valfli yapısı sayesinde birkaç nefeste şişirilebilir.",
                    "540", 40, "Uyku Sistemleri");
            seedProduct("MicroFlame Katlanır Vidalı Kamp Ocağı",
                    "3000W ısı gücüyle 1 litre suyu ortalama 3–4 dakikada kaynatabilen paslanmaz çelik kompakt ocaktır. Standart EN417 vidalı gaz kartuşlarının çoğuyla uyumludur ve kendinden çakmaklıdır.",
                    "1150", 25, "Kamp Mutfağı");
            seedProduct("ChefCamp Portatif Çantalı Kamp Ocağı",
                    "Geniş tencere ve tavalar için dengeli ızgara sunan, plastik taşıma çantalı tek gözlü portatif ocaktır. Uzun tip 227 gr bütan kartuşlarla çalışır ve alev emniyet kilidine sahiptir.",
                    "1490", 20, "Kamp Mutfağı");
            seedProduct("Vidalı 4 Mevsim Kamp Gaz Kartuşu (450 gr)",
                    "İzobütan, propan ve bütan karışımı sayesinde serin havalarda da dengeli yanma sağlayan çift valfli kartuştur. Vidalı tip ocaklar ve gazlı kamp fenerleriyle uyumludur.",
                    "380", 80, "Kamp Mutfağı");
            seedProduct("ArcticKeep 1.2 Litre Vakumlu Çelik Termos",
                    "Çift duvarlı 304 paslanmaz çelik gövdesiyle içecekleri ortam koşullarına bağlı olarak 24 saate kadar sıcak, 36 saate kadar soğuk tutabilir. Sızdırmaz kapağı bardak olarak kullanılabilir.",
                    "1950", 35, "Kamp Mutfağı");
            seedProduct("TrailCook 2 Kişilik Katlanır Tencere & Kupa Seti",
                    "Sert eloksallı alüminyumdan üretilen 1,2 L tencere, tava kapağı, 2 katlanır kulplu kupa ve süngerden oluşur. Parçalar iç içe geçerek 230 gr gaz kartuşuyla birlikte tek file çantada taşınabilir.",
                    "1380", 28, "Kamp Mutfağı");
            seedProduct("BaseCamp Yüksek Sırtlı Katlanır Kamp Sandalyesi",
                    "130 kg taşıma kapasiteli çelik iskeleti, 600D kalın kumaşı ve yan bardaklık cebiyle uzun oturumlarda destek sağlar. Omuz askılı taşıma kılıfına hızlıca toplanır.",
                    "1690", 24, "Kamp Mobilyaları");
            seedProduct("FeatherSit Ultra Hafif Alüminyum Kamp Sandalyesi",
                    "Yaklaşık 980 gram ağırlığında, 7075 serisi alüminyum çubuklardan oluşan yürüyüş ve motosiklet kamplarına uygun sandalyedir. 110 kg taşıma kapasitesine sahiptir ve sırt çantasına kolayca sığar.",
                    "2150", 16, "Kamp Mobilyaları");
            seedProduct("RollTop Alüminyum Katlanır Kamp Masası",
                    "70x70 cm üst tablası ve neme dayanıklı alüminyum çıtalarıyla 4 kişilik yemek düzeni kurmaya uygundur. Rulo şeklinde sarılıp bez taşıma çantasında saklanabilir.",
                    "2290", 19, "Kamp Mobilyaları");
            seedProduct("SkySway Çift Kişilik Paraşüt Kumaş Hamak",
                    "270x140 cm geniş ölçüsü, nefes alan ripstop naylon kumaşı ve 200 kg taşıma kapasitesiyle iki kişilik kullanıma uygundur. 2 adet karabina ve ağaç dostu geniş askı kayışları kutuya dahildir.",
                    "1120", 32, "Kamp Mobilyaları");
            seedProduct("CampCot Katlanır Alüminyum Kamp Yatağı",
                    "Yerden 18 cm yüksekte uyuma imkanı sunarak soğuk, nemli ve taşlı zeminle teması kesen portatif kamp yatağıdır. 120 kg taşıma kapasitesine sahiptir ve kurulumu alet gerektirmez.",
                    "3750", 8, "Kamp Mobilyaları");
            seedProduct("LumenTrail 450 Lümen Şarjlı Kafa Lambası",
                    "Beyaz spot, geniş açı ve gece görüşünü koruyan kırmızı ışık modlarına sahip USB-C şarjlı kafa lambasıdır. IPX5 su sıçramasına dayanıklıdır ve düşük modda 30 saate kadar çalışabilir.",
                    "980", 42, "Aydınlatma & Enerji");
            seedProduct("GlowTent Dimmerli Çadır İçi Kamp Feneri",
                    "360 derece sıcak sarı ve gün ışığı tonlarında kademesiz parlaklık ayarı sunan askılı kamp feneridir. 5000 mAh dahili bataryası acil durumlarda telefon şarjı için powerbank olarak kullanılabilir.",
                    "1190", 27, "Aydınlatma & Enerji");
            seedProduct("SunVolt 20.000 mAh Solar Destekli Powerbank",
                    "Darbeye ve toza dayanıklı silikon gövdesi, 22.5W hızlı şarj çıkışı ve acil durumlar için entegre güneş paneliyle doğa koşullarına uygundur. Aynı anda 3 cihazı şarj edebilir.",
                    "2100", 21, "Aydınlatma & Enerji");
            seedProduct("FoldSolar 40W Katlanır Güneş Paneli",
                    "Monokristal hücreleriyle telefon, powerbank ve küçük güç istasyonlarını doğrudan güneşten şarj eder. Çadır üstüne veya çantaya asmak için 4 köşesinde karabina halkaları yer alır.",
                    "4850", 10, "Aydınlatma & Enerji");
            seedProduct("RetroCamp 10 Metre USB Şerit Kamp Işığı",
                    "Çadır içi veya tente altı ambiyans aydınlatması için tasarlanmış, rulo mekanizmalı sıcak sarı LED ışık şerididir. Standart bir powerbank ile çalışır ve suya dayanıklı silikon kaplamaya sahiptir.",
                    "490", 55, "Aydınlatma & Enerji");
            seedProduct("SummitPack 60+10L Trekking Sırt Çantası",
                    "Ayarlanabilir sırt yüksekliği, alüminyum destek çerçevesi, alt uyku tulumu bölmesi ve dahili yağmurluğu ile çok günlük kamplar için tasarlanmıştır. Bel kemerinde hızlı erişim cepleri bulunur.",
                    "4600", 15, "Çanta & Aksesuar");
            seedProduct("DryShield 20 Litre Su Geçirmez Kuru Torba",
                    "Kaynak dikişli 500D PVC branda malzemesiyle elektronik cihazları ve yedek kıyafetleri yağmurdan ve su sıçramalarından korur. Çıkarılabilir omuz askısıyla su kenarı etkinliklerinde de taşınabilir.",
                    "680", 38, "Çanta & Aksesuar");
            seedProduct("MultiCraft 14 Fonksiyonlu Paslanmaz Çok Amaçlı Alet",
                    "Pense, bıçak, testere, konserve açacağı ve tornavida uçlarını tek gövdede toplayan kilitli kamp aletidir. Kemer klipsli taşıma kılıfıyla birlikte gelir.",
                    "1450", 26, "Çanta & Aksesuar");
            seedProduct("TrailGrip Teleskopik Trekking Batonu (Çift)",
                    "65 cm'den 135 cm'ye kadar hızlı klipsle ayarlanabilen, mantar tutma saplı ve darbe emici yürüyüş batonudur. Çamur ve kar sepetleri kutu içeriğine dahildir.",
                    "1550", 23, "Çanta & Aksesuar");
            seedProduct("TimberEdge Fiberglas Saplı Kamp Baltası",
                    "36 cm kompakt uzunluğu ve kaymaz elastomer kaplamalı sapıyla odun kırma ve çadır kazığı çakma işlerini kolaylaştırır. Güvenli taşıma için kilitli bıçak kılıfı bulunur.",
                    "1290", 17, "Çanta & Aksesuar");
            seedProduct("İlk Adım 2 Kişilik Başlangıç Kamp Seti",
                    "1 adet 2 kişilik 3 mevsim çadır, 2 adet 10°C uyku tulumu ve 2 adet katlanabilir köpük mattan oluşan ekonomik başlangıç paketidir. Hafta sonu orman ve sahil kampları için temel ihtiyaçları tek seferde karşılar.",
                    "7950", 12, "Kamp Setleri");
            seedProduct("Konfor Serisi 2 Kişilik Çift Kamp Seti",
                    "3 kişilik geniş otomatik çadır, 2 adet 0°C uyku tulumu, 2 adet şişme mat ve 1 adet dimmerli çadır fenerini bir araya getirir. Rahat uyku ve hızlı kurulum arayan çiftler için hazırlanmıştır.",
                    "12400", 7, "Kamp Setleri");
            seedProduct("Solo Trekking & Hafif Kamp Paketi",
                    "1 kişilik ultralight çadır, 0°C mumya uyku tulumu, ultralight şişme mat ve katlanır vidalı kamp ocağından oluşur. Toplam ağırlık yaklaşık 3,5 kg seviyesinde tutularak sırt çantalı yürüyüşçülere göre kurgulanmıştır.",
                    "11800", 9, "Kamp Setleri");
            seedProduct("Kamp Mutfağı & Keyif Seti",
                    "2 adet yüksek sırtlı katlanır sandalye, 1 adet alüminyum katlanır masa ve 1 adet 1.2 L çelik termosu içerir. Günübirlik doğa kaçamakları ve araçla yapılan kamplar için uygundur.",
                    "5200", 14, "Kamp Setleri");
    }

    /** Görseli olan ürünlere imageUrl atanır; olmayanlarda arayüz kategoriye uygun bir ikon gösterir. */
    private void seedProduct(String name, String description, String price, int stock, String category) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(description);
        p.setPrice(new BigDecimal(price));
        p.setStockQuantity(stock);
        p.setCategory(category);
        p.setImageUrl(PRODUCT_IMAGES.get(name));
        productRepository.save(p);
    }
}
