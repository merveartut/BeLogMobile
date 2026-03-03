///home/merve/BeLogMobile/app/blog/[slug].tsx

import FavoriteButton from "@/components/FavoriteButton";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { ArrowLeft, Copy, Edit2, Instagram, Share2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import RenderHtml from "react-native-render-html";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";

const { width } = Dimensions.get("window");

export default function BlogDetail() {
  const { slug } = useLocalSearchParams();
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const insets = useSafeAreaInsets();
  const [isCapturing, setIsCapturing] = useState(false);
  const storyCardRef = useRef(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  const { t } = useTranslation();

  useEffect(() => {
    const loadPost = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");
        const user = userData ? JSON.parse(userData) : null;
        setCurrentUser(user); // Kullanıcıyı kaydet

        const url = `https://www.thebelog.com/api/posts/${slug}${user ? `?email=${user.email}` : ""}`;
        const res = await fetch(url);
        const data = await res.json();
        setPost(data);
      } catch (err) {
        console.error("Detay Yükleme Hatası:", err);
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [slug]);

  const handleEdit = () => {
    router.push({
      pathname: "/editor",
      params: { slug: post.slug }, // Mevcut postun slug'ını gönderiyoruz
    });
  };

  if (loading)
    return (
      <View className="flex-1 bg-beLogBeige justify-center items-center">
        <ActivityIndicator size="large" color="#f92743" />
      </View>
    );

  const getCleanContent = () => {
    if (!post || !post.content) return "";

    try {
      let rawHtml = "";
      const parsed = JSON.parse(post.content);

      // 1. JSON (EditorJS) formatındaysa
      if (parsed.blocks && parsed.blocks.length > 0) {
        rawHtml = parsed.blocks.map((block: any) => block.data.text).join("");
      } else {
        rawHtml = post.content;
      }

      // 2. ⚡ KRİTİK TEMİZLİK: Hatalı URL ve Devasa Base64 kontrolü
      return (
        rawHtml
          .replace(/\\"/g, '"')
          .replace(/\\n/g, "")
          .replace(/^"|"$/g, "")
          // Hatanın ana kaynağı: "about:blank" veya boş src'leri temizle
          .replace(/src="about:blank"/g, 'src=""')
          .replace(/src='about:blank'/g, "src=''")
        // Eğer base64 verisi çok bozuksa veya aşırı büyükse (iOS handler hatası için)
        // Opsiyonel: Çok eski ve hatalı base64 resimleri tamamen kaldırmak istersen:
        // .replace(/<img[^>]*src="data:image\/[^">]+"[^>]*>/g, "🔍 [Görsel optimize edilmemiş]")
      );
    } catch (e) {
      // 3. Düz metinse temizle
      return post.content
        .replace(/\\"/g, '"')
        .replace(/\\n/g, "")
        .replace(/^"|"$/g, "");
    }
  };

  const cleanHtml = getCleanContent();

  // 🎨 MOBİL STİLLER (Editörle uyumlu)
  const tagsStyles = {
    body: {
      fontFamily: Platform.OS === "ios" ? "Georgia" : "serif", // Daktilo havası için
    },
    p: {
      color: "#1e293b",
      lineHeight: 26,
      marginBottom: 18,
      fontSize: 17,
    },
    h1: {
      color: "#0f172a",
      fontWeight: "800",
      fontSize: 28,
      marginTop: 24,
      marginBottom: 12,
      lineHeight: 34,
    },
    h2: {
      color: "#0f172a",
      fontWeight: "700",
      fontSize: 22,
      marginTop: 20,
      marginBottom: 10,
      lineHeight: 28,
    },
    h3: {
      color: "#0f172a",
      fontWeight: "600",
      fontSize: 20,
      marginTop: 18,
      marginBottom: 8,
    },
    // 💡 GÖRSEL STİLİ (Web .custom-blog-render img kuralı)
    img: {
      borderRadius: 12,
      marginTop: 16,
      marginBottom: 16,
    },
  };

  const classesStyles = {
    image: {
      marginTop: 16,
      marginBottom: 16,
      borderRadius: 12,
    },
    "image-style-align-left": { alignSelf: "center" }, // Mobilde float'ı iptal et
    "image-style-side": { alignSelf: "center" },
  };

  const getPlainText = (html: string) => {
    if (!html) return "";
    return html
      .replace(/<[^>]*>?/gm, "") // Tüm HTML etiketlerini siler
      .replace(/&nbsp;/g, " ") // Boşluk karakterlerini düzeltir
      .replace(/&amp;/g, "&") // Özel karakterleri düzeltir
      .trim();
  };

  const getFirstImage = (html: string) => {
    if (!html) return null;
    const cleanHtml = html.replace(/&quot;/g, '"').replace(/\\"/g, '"');
    const match = cleanHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (!match) return null;
    let src = match[1].replace(/^[\\"]+|[\\"]+$/g, "").trim();

    if (src && !src.startsWith("http") && !src.startsWith("/")) {
      src = `https://www.thebelog.com/${src}`;
    } else if (src.startsWith("/")) {
      src = `https://www.thebelog.com${src}`;
    }
    return src;
  };

  const shareImage = post?.imageUrl || getFirstImage(post?.content);

  const postUrl = `https://www.thebelog.com/blog/${slug}`;

  // 1. Sadece Link Kopyala
  const handleCopyLink = async () => {
    await Clipboard.setStringAsync(postUrl);
    setShowShareMenu(false);
    Alert.alert("Başarılı", "Bağlantı panoya kopyalandı.");
  };

  const handleStoryShare = async () => {
    setShowShareMenu(false);
    await onShare(); // Mevcut afiş oluşturma fonksiyonun
  };

  // 3. Sadece Görseli Kaydet/Paylaş (Afiş oluştur ama Instagram'ı zorlama)
  const handleOnlyImage = async () => {
    setShowShareMenu(false);
    setIsCapturing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const uri = await captureRef(storyCardRef, { format: "png", quality: 1.0 });
    setIsCapturing(false);
    await Sharing.shareAsync(uri);
  };

  const onShare = async () => {
    const postUrl = `https://www.thebelog.com/blog/${slug}`;

    try {
      setIsCapturing(true);

      // 1. Linki Panoya Kopyala
      await Clipboard.setStringAsync(postUrl);

      // 2. Afişin Hazırlanması için bekle
      await new Promise((resolve) =>
        setTimeout(resolve, shareImage ? 1200 : 600),
      );

      const uri = await captureRef(storyCardRef, {
        format: "png",
        quality: 1.0,
        result: "tmpfile",
      });

      setIsCapturing(false);

      // 3. Instagram veya Paylaşım Menüsünü Aç
      if (Platform.OS === "ios") {
        const instagramUrl = `instagram-stories://share?backgroundImage=${encodeURIComponent(uri)}&source_application=com.belog.mobile`;
        const canOpen = await Linking.canOpenURL("instagram-stories://share");

        if (canOpen) {
          // Link zaten kopyalandı, kullanıcıya bir bildirim verip yönlendiriyoruz
          Alert.alert(
            "Afiş Hazır!",
            "Yazı bağlantısı kopyalandı. Instagram'da 'Bağlantı' çıkartması olarak yapıştırabilirsin.",
            [{ text: "Tamam", onPress: () => Linking.openURL(instagramUrl) }],
          );
        } else {
          await Sharing.shareAsync(uri);
        }
      } else {
        await Sharing.shareAsync(uri);
      }
    } catch (error) {
      setIsCapturing(false);
      console.error("Paylaşım Hatası:", error);
      Alert.alert("Hata", "Görsel oluşturulamadı.");
    }
  };
  return (
    <View className="flex-1 bg-beLogBeige">
      <Stack.Screen options={{ headerShown: false }} />

      <View
        collapsable={false}
        ref={storyCardRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1080,
          height: 1920,
          backgroundColor: "#f5f3ea", // bg-beLogBeige
          padding: 80,
          zIndex: -9999,
          opacity: 1,
        }}
      >
        <View style={{ alignItems: "center", marginTop: 60 }}>
          <Text style={{ fontSize: 80, fontWeight: "900", color: "#0f172a" }}>
            Be Log<Text style={{ color: "#f92743" }}>.</Text>
          </Text>
        </View>

        {/* 💡 POST GÖRSELİ - Artık hem kapak hem de ilk resmi tanıyor */}
        <View style={{ marginTop: 80, alignItems: "center" }}>
          {shareImage ? (
            <Image
              source={{ uri: shareImage }}
              key={shareImage} // URL değişirse render'ı zorla
              onLoad={() => setIsImageLoaded(true)}
              style={{
                width: 920,
                height: 750,
                borderRadius: 40,
                backgroundColor: "#e2e8f0",
              }}
              resizeMode="cover"
            />
          ) : (
            /* Görsel yoksa daktilo efekti (PostList'teki gibi) */
            <View
              style={{
                width: 920,
                height: 850,
                backgroundColor: "white",
                borderRadius: 40,
                padding: 40,
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#e2e8f0",
              }}
            >
              <Text
                style={{
                  fontSize: 40,
                  color: "#94a3b8",
                  fontStyle: "italic",
                  lineHeight: 60,
                  textAlign: "center",
                }}
              >
                {getPlainText(getCleanContent()).substring(0, 300)}...
              </Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 80, paddingHorizontal: 20 }}>
          <Text
            style={{
              fontSize: 85,
              fontWeight: "900",
              color: "#0f172a",
              fontStyle: "italic",
              lineHeight: 100,
            }}
          >
            {post?.title}
          </Text>
          <View
            style={{
              height: 8,
              width: 300,
              backgroundColor: "#f92743",
              marginVertical: 40,
            }}
          />

          <Text
            numberOfLines={4}
            style={{ fontSize: 44, color: "#334155", lineHeight: 60 }}
          >
            {getPlainText(getCleanContent()).substring(0, 200)}...
          </Text>
        </View>

        {/* YAZAR VE ALT BİLGİ */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            position: "absolute",
            bottom: 120,
            left: 100,
          }}
        >
          <View style={{ marginLeft: 15 }}>
            <Text
              style={{ fontSize: 30, color: "#94a3b8", fontWeight: "bold" }}
            >
              YAZAR
            </Text>
            <Text style={{ fontSize: 55, fontWeight: "700", color: "#0f172a" }}>
              {post?.author}
            </Text>
          </View>
        </View>
        <View
          style={{
            position: "absolute",
            bottom: 40,
            width: "100%",
            alignItems: "center",
            left: 80,
          }}
        >
          <Text
            style={{
              color: "#94a3b8",
              fontSize: 22,
              fontWeight: "bold",
              letterSpacing: 4,
            }}
          >
            WWW.THEBELOG.COM
          </Text>
        </View>
      </View>
      {/* 🔵 ASIL İÇERİK (Z-Index ile öne alındı) */}
      <View className="flex-1 bg-beLogBeige" style={{ zIndex: 10 }}>
        {/* 🟢 YENİ HEADER: Artık Absolute değil, normal akışta yer kaplıyor */}
        <View
          style={{
            paddingTop: insets.top > 0 ? insets.top : 20, // iOS çentik veya Android payı
            paddingBottom: 10,
            paddingHorizontal: 20,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "bg-beLogBeige", // Ya da bg-beLogBeige yapabilirsin
            borderBottomWidth: 1,
            borderBottomColor: "#f1f5f9", // Hafif bir ayırıcı çizgi
          }}
        >
          {/* Sol Taraf: Geri Butonu */}
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ padding: 8 }}
          >
            <ArrowLeft size={24} color="#0f172a" />
          </TouchableOpacity>

          {/* Sağ Taraf: İkonlar Grubu */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            {post && currentUser && post.author === currentUser.name && (
              <TouchableOpacity onPress={handleEdit} style={{ padding: 5 }}>
                <Edit2 size={20} color="#f92743" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => setShowShareMenu(true)}
              style={{ padding: 5 }}
            >
              <Share2 size={22} color="#0f172a" />
            </TouchableOpacity>

            {post && (
              <FavoriteButton
                slug={slug as string}
                initialCount={post.favoriteCount}
                isInitiallyFavorited={post.favoritedBy?.length > 0}
                isCompact={true}
              />
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Featured Image */}
          {post.imageUrl && (
            <Image
              source={{ uri: post.imageUrl }}
              className="w-full h-72 bg-slate-200"
              resizeMode="cover"
            />
          )}

          <View className="px-6 mt-8">
            {/* Categories */}
            <View className="flex-row flex-wrap gap-2 mb-4">
              {post.categories?.map((cat: string, i: number) => (
                <View key={cat} className="bg-slate-900 px-3 py-1 rounded-md">
                  <Text className="text-white text-[10px] font-bold uppercase">
                    {cat}
                  </Text>
                </View>
              ))}
            </View>

            {/* Title */}
            <Text className="text-4xl font-black text-slate-900 leading-tight italic tracking-tighter mb-6">
              {post.title}
            </Text>

            {/* Author & Date */}
            <View className="flex-row items-center justify-between py-6 border-t border-slate-200 mb-8">
              <View className="flex-row gap-1 items-center">
                <View className="w-8 h-8 rounded-full bg-white border border-slate-900 items-center justify-center">
                  <Text className="font-bold">{post.author?.charAt(0)}</Text>
                </View>
                <View>
                  <Text className="font-bold text-slate-900">
                    {post.author}
                  </Text>
                </View>
              </View>
              <Text className="text-xs text-slate-400 uppercase">
                {new Date(post.createdAt).toLocaleDateString("tr-TR")}
              </Text>
            </View>

            {/* HTML Content Rendering */}
            {cleanHtml ? (
              <RenderHtml
                contentWidth={width - 48} // 24px soldan + 24px sağdan padding
                source={{
                  html: cleanHtml,
                  baseUrl: "https://www.thebelog.com",
                }}
                tagsStyles={tagsStyles as any}
                classesStyles={classesStyles as any} // 💡 Class bazlı stilleri de tanıtalım
                // 💡 KRİTİK AYARLAR
                ignoredStyles={["height", "width", "float", "display"] as any}
                renderersProps={{
                  img: {
                    // Web'deki height:auto mantığını mobilde zorla
                    enableExperimentalPercentWidth: true,
                    initialDimensions: {
                      width: width - 48,
                      height: 250, // Yer tutucu yükseklik
                    },
                  },
                }}
              />
            ) : (
              <ActivityIndicator color="#f92743" />
            )}
          </View>
        </ScrollView>
      </View>

      {/* 🟢 ALTTAN AÇILAN PAYLAŞIM MENÜSÜ */}
      <Modal
        visible={showShareMenu}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowShareMenu(false)}
      >
        <Pressable
          className="flex-1 bg-black/40 justify-end"
          onPress={() => setShowShareMenu(false)}
        >
          <View className="bg-beLogBeige rounded-t-[40px] p-8 pb-12 shadow-2xl">
            {/* Sürükleme Çubuğu Görüntüsü */}
            <View className="w-12 h-1.5 bg-slate-300 rounded-full self-center mb-8" />

            <View className="space-y-4">
              {/* Seçenek 1: Instagram Story */}
              <TouchableOpacity
                onPress={handleStoryShare}
                className="flex-row items-center bg-white p-5 rounded-3xl border border-slate-100 shadow-sm"
              >
                <View className="bg-pink-100 p-3 rounded-2xl mr-4">
                  <Instagram size={24} color="#f92743" />
                </View>
                <View>
                  <Text className="font-bold text-slate-900 text-base">
                    Instagram Story
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Seçenek 2: Sadece Bağlantı */}
              <TouchableOpacity
                onPress={handleCopyLink}
                className="flex-row items-center bg-white p-5 rounded-3xl border border-slate-100 shadow-sm"
              >
                <View className="bg-blue-100 p-3 rounded-2xl mr-4">
                  <Copy size={24} color="#3b82f6" />
                </View>
                <Text className="font-bold text-slate-900 text-base">
                  {t("copyLink")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>
      {/* Paylaşım yaparken bir yükleme ekranı gösterelim */}
      {isCapturing && (
        <View
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(245, 243, 234, 0.9)",
            zIndex: 9999,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="large" color="#f92743" />
          <Text style={{ marginTop: 20, fontWeight: "bold", color: "#0f172a" }}>
            Daktilodan afiş hazırlanıyor...
          </Text>
        </View>
      )}
    </View>
  );
}
