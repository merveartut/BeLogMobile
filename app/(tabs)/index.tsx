import PopularPosts from "@/components/PopularPosts";
import PostList from "@/components/PostList";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function HomeScreen() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { t, i18n } = useTranslation();

  const fetchPosts = async () => {
    try {
      // 1. Hafızadaki kullanıcıyı al
      const userData = await AsyncStorage.getItem("user");
      const user = userData ? JSON.parse(userData) : null;

      // 2. Eğer kullanıcı varsa URL'e email ekle (Backend artık bunu bekliyor)
      const baseUrl = "https://www.thebelog.com/api/posts";
      const url = user ? `${baseUrl}?email=${user.email}` : baseUrl;

      const res = await fetch(url);
      const data = await res.json();

      setPosts(data);
    } catch (err) {
      console.error("Fetch Hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  const popularPosts = posts
    .filter((post: any) => post.favoriteCount > 0)
    .sort((a, b) => b.favoriteCount - a.favoriteCount)
    .slice(0, 5);

  // useFocusEffect kullanarak Login'den her geri dönüldüğünde favorileri tazeliyoruz
  useFocusEffect(
    useCallback(() => {
      fetchPosts();
    }, []),
  );

  return (
    <SafeAreaView className="flex-1 bg-beLogBeige">
      <ScrollView className="px-5">
        {/* Header Section */}
        <View className="py-10 border-b border-slate-300">
          <Text className="text-4xl font-bold text-slate-900 leading-tight">
            Curated Thoughts on Code, Life, and{" "}
            <Text className="text-beLogRed">Everything</Text> in Between.
          </Text>
        </View>

        {/* Popular Posts - Grid'in üzerinde bir şerit olarak kalması hiyerarşi için daha iyi */}
        {popularPosts.length > 0 && <PopularPosts posts={popularPosts} />}

        <Text className="text-[12px] font-black text-slate-400 uppercase tracking-[4px] mt-6 -mb-2">
          {t("latestPosts")}
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#f92743" className="mt-10" />
        ) : (
          <PostList posts={posts} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
