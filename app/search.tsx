import { Href, Link, useRouter } from "expo-router";
import { ArrowLeft, Search as SearchIcon, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import FavoriteButton from "../components/FavoriteButton";

const { width } = Dimensions.get("window");
const cardWidth = (width - 32 - 15) / 2;

export default function SearchScreen() {
  const [searchValue, setSearchValue] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  // HTML temizleme ve Görsel çekme yardımcıları (PostList'ten aldık)
  const stripHtml = (html: string) => {
    if (!html) return "";
    return html
      .replace(/<[^>]*>?/gm, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const getFirstImage = (html: string) => {
    if (!html) return null;
    const cleanHtml = html.replace(/&quot;/g, '"').replace(/\\"/g, '"');
    const match = cleanHtml.match(/<img[^+]+src=["']([^"']+)["']/i);
    if (!match) return null;
    let src = match[1].replace(/^[\\"]+|[\\"]+$/g, "").trim();
    if (src && !src.startsWith("http") && !src.startsWith("/")) {
      src = `https://www.thebelog.com/${src}`;
    } else if (src.startsWith("/")) {
      src = `https://www.thebelog.com${src}`;
    }
    return src;
  };

  useEffect(() => {
    if (searchValue.trim().length < 2) {
      setResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://www.thebelog.com/api/search?q=${searchValue}`,
        );
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Arama hatası:", error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchValue]);

  return (
    <SafeAreaView className="flex-1 bg-beLogBeige">
      {/* Search Header */}
      <View className="flex-row items-center p-4 bg-beLogBeige">
        <TouchableOpacity
          onPress={() => router.back()}
          className="mr-3 p-2 active:scale-90"
        >
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center bg-white/80 p-3 rounded-2xl border border-slate-200/50 shadow-sm">
          <SearchIcon size={18} color="#f92743" />
          <TextInput
            autoFocus
            placeholder={t("search")}
            className="flex-1 ml-2 text-base text-slate-900 font-medium"
            style={{
              height: 34, // Kutunun toplam yüksekliğini sabitleyerek kontrolü ele alıyoruz
              textAlignVertical: "center",
              includeFontPadding: false,
              // iOS'te bazen lineHeight kesilmeye sebep olur, bunu 1 yaparak metni serbest bırakıyoruz
              lineHeight: 0,
            }}
            value={searchValue}
            onChangeText={setSearchValue}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
          />
          {searchValue.length > 0 && (
            <Pressable onPress={() => setSearchValue("")}>
              <X size={18} color="#94a3b8" />
            </Pressable>
          )}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#f92743" size="large" />
          <Text className="mt-4 text-slate-400 font-medium italic">
            Daktilo taranıyor...
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          numColumns={2}
          keyExtractor={(item) => item.id.toString()}
          columnWrapperStyle={{
            justifyContent: "space-between",
            paddingHorizontal: 16,
          }}
          contentContainerStyle={{ paddingVertical: 16 }}
          ListEmptyComponent={() => (
            <View className="mt-20 items-center px-10">
              <Text className="text-slate-400 text-center text-base italic">
                {searchValue.length >= 2
                  ? "Eşleşen yazı bulunamadı."
                  : t("searchTip")}
              </Text>
            </View>
          )}
          renderItem={({ item }) => {
            const displayImage =
              item.imageUrl || getFirstImage(item.content || "");
            return (
              <Link href={`/blog/${item.slug}` as Href} asChild>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={{ width: cardWidth, minHeight: 240 }}
                  className="bg-white/70 rounded-[24px] border border-slate-200/60 mb-5 overflow-hidden shadow-sm"
                >
                  {/* Görsel Bölümü */}
                  <View className="w-full h-32 bg-slate-100 overflow-hidden">
                    {displayImage ? (
                      <Image
                        source={{ uri: displayImage }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-full h-full bg-[#fdfdfb] p-3 border-b border-slate-100">
                        <Text
                          numberOfLines={6}
                          className="text-[9px] text-slate-400 font-serif italic leading-3"
                        >
                          {stripHtml(item.content || "")}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* İçerik Bölümü */}
                  <View className="p-3 flex-1 justify-between">
                    <View className="flex-row items-center mb-1">
                      {item.categories?.slice(0, 1).map((cat: string) => (
                        <Text
                          key={cat}
                          className="text-[8px] font-black uppercase tracking-widest text-beLogRed"
                        >
                          {cat}
                        </Text>
                      ))}
                    </View>

                    <Text
                      numberOfLines={2}
                      className="text-sm font-black text-slate-900 leading-tight mb-2 italic"
                    >
                      {item.title}
                    </Text>

                    <View className="flex-row justify-between items-center pt-2 border-t border-slate-100/80">
                      <View className="flex-1">
                        <Text
                          numberOfLines={1}
                          className="text-[10px] font-bold text-slate-800"
                        >
                          {item.author?.name || item.author || "Be Log"}
                        </Text>
                      </View>
                      <FavoriteButton
                        slug={item.slug}
                        initialCount={item.favoriteCount || 0}
                        isInitiallyFavorited={
                          item.favoritedBy && item.favoritedBy.length > 0
                        }
                        isCompact={true}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              </Link>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
