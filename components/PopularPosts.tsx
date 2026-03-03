import { Href, Link } from "expo-router";
import { Star } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function PopularPosts({ posts }: { posts: any[] }) {
  const { t } = useTranslation();

  // HTML etiketlerini temizleme fonksiyonu
  const stripHtml = (html: string) => {
    if (!html) return "";
    return html
      .replace(/<[^>]*>?/gm, " ") // Etiketleri temizle
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ") // Fazla boşlukları al
      .trim();
  };

  const getFirstImage = (html: string) => {
    if (!html) return null;
    const cleanHtml = html.replace(/&quot;/g, '"').replace(/\\"/g, '"');
    const match = cleanHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (!match) return null;
    let src = match[1].replace(/^[\\"]+|[\\"]+$/g, "").trim();
    return src.startsWith("/") ? `https://www.thebelog.com${src}` : src;
  };

  return (
    <View className="mt-8 mb-4">
      {/* Header Section aynı */}
      <View className="px-5 mb-5">
        <Text className="text-3xl font-black text-slate-900 tracking-tighter italic">
          {t("most")} <Text className="text-beLogRed">{t("loved")}</Text>
        </Text>
        <View className="h-1 w-20 bg-slate-900 mt-1" />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingLeft: 20,
          paddingRight: 10,
          paddingVertical: 10,
        }}
      >
        {posts.map((post, index) => {
          const displayImage = post.imageUrl || getFirstImage(post.content);

          return (
            <Link key={post.id} href={`/blog/${post.slug}` as Href} asChild>
              <TouchableOpacity
                activeOpacity={0.9}
                className="mr-4 bg-white border border-slate-200 p-3 rounded-[24px] w-[220px] shadow-sm relative overflow-visible"
              >
                {/* Sıra Numarası */}
                <View
                  className="absolute -top-2 -left-2 w-7 h-7 bg-slate-900 items-center justify-center rounded-lg z-10"
                  style={{ transform: [{ rotate: "-10deg" }] }}
                >
                  <Text className="text-white font-black text-[10px]">
                    0{index + 1}
                  </Text>
                </View>

                {/* ÇÖZÜM: displayImage varsa Image, yoksa Preview gösteriyoruz */}
                {displayImage ? (
                  <View className="w-full h-32 bg-slate-100 rounded-xl overflow-hidden mb-3">
                    <Image
                      source={{
                        uri: displayImage.startsWith("http")
                          ? displayImage
                          : `https://www.thebelog.com${displayImage}`,
                      }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  </View>
                ) : (
                  <View className="w-full h-32 bg-slate-50 rounded-xl p-3 mb-3 border border-slate-100 border-dashed">
                    <Text
                      numberOfLines={5}
                      className="text-[11px] text-slate-500 font-serif italic leading-4"
                    >
                      {stripHtml(post.content)}
                    </Text>
                  </View>
                )}

                <View className="flex-1 justify-between">
                  <Text
                    numberOfLines={2}
                    className="font-bold text-slate-900 leading-tight mb-2 text-[14px] italic"
                  >
                    {post.title}
                  </Text>

                  <View className="flex-row items-center justify-between pt-3 border-t border-slate-50">
                    <Text className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
                      {post.author}
                    </Text>
                    <View className="flex-row items-center gap-1">
                      <Text className="text-beLogRed font-black text-xs">
                        {post.favoriteCount}
                      </Text>
                      <Star size={12} color="#f92743" fill="#f92743" />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            </Link>
          );
        })}
      </ScrollView>
    </View>
  );
}
