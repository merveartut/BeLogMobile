import { Href, Link } from "expo-router";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";
import FavoriteButton from "./FavoriteButton";

const { width } = Dimensions.get("window");
const cardWidth = (width - 40 - 15) / 2;

export default function PostList({ posts }: { posts: any[] }) {
  // HTML etiketlerini temizleyen yardımcı fonksiyon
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

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
      }}
      className="py-6"
    >
      {posts.map((post) => {
        const displayImage = post.imageUrl || getFirstImage(post.content);

        return (
          <Link key={post.slug} href={`/blog/${post.slug}` as Href} asChild>
            <TouchableOpacity
              activeOpacity={0.9}
              style={{ width: cardWidth, minHeight: 240 }}
              className="bg-white/70 rounded-[24px] border border-slate-200/60 mb-5 overflow-hidden shadow-sm"
            >
              {/* Image Section / Text Preview Section */}
              <View className="w-full h-32 bg-slate-100 overflow-hidden">
                {displayImage ? (
                  <Image
                    source={{ uri: displayImage }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  /* Görsel yoksa daktilo kağıdı efekti */
                  <View className="w-full h-full bg-[#fdfdfb] p-3 border-b border-slate-100">
                    <Text
                      numberOfLines={6}
                      className="text-[9px] text-slate-400 font-serif italic leading-3"
                    >
                      {stripHtml(post.content)}
                    </Text>
                    {/* Estetik bir daktilo şeridi detayı alt köşeye */}
                    <View className="absolute bottom-1 right-1 opacity-20">
                      <Text className="text-[8px] font-black uppercase">
                        Be Log.
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Content Section */}
              <View className="p-3 flex-1 justify-between">
                <View className="flex-row items-center mb-1">
                  {post.categories?.slice(0, 1).map((cat: string) => (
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
                  {post.title}
                </Text>

                <View className="flex-row justify-between items-center pt-2 border-t border-slate-100/80">
                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      className="text-[10px] font-bold text-slate-800"
                    >
                      {post.author}
                    </Text>
                  </View>

                  <FavoriteButton
                    slug={post.slug}
                    initialCount={post.favoriteCount}
                    isInitiallyFavorited={
                      post.favoritedBy && post.favoritedBy.length > 0
                    }
                    isCompact={true}
                  />
                </View>
              </View>
            </TouchableOpacity>
          </Link>
        );
      })}
    </View>
  );
}
