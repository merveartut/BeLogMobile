import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import PostList from "../../components/PostList"; // Mevcut PostList bileşenini kullanıyoruz

export default function FavoritesScreen() {
  const [favoritePosts, setFavoritePosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const { t } = useTranslation();

  const fetchFavorites = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (!userData) {
        setUser(null);
        setFavoritePosts([]);
        setLoading(false);
        return;
      }

      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);

      // Tüm postları, kullanıcının favori durumunu da içerecek şekilde çekiyoruz
      const res = await fetch(
        `https://www.thebelog.com/api/posts?email=${parsedUser.email}`,
      );
      const allPosts = await res.json();

      // Sadece bu kullanıcı tarafından favorilenmiş olanları filtrele
      const favorites = allPosts.filter(
        (post: any) => post.favoritedBy && post.favoritedBy.length > 0,
      );

      setFavoritePosts(favorites);
    } catch (error) {
      console.error("Favorites Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchFavorites();
    }, []),
  );

  if (loading) return <ActivityIndicator className="flex-1" color="#f92743" />;

  if (!user) {
    return (
      <View className="flex-1 bg-beLogBeige justify-center items-center px-10">
        <Heart size={48} color="#94a3b8" strokeWidth={1} />
        <Text className="text-xl font-black text-slate-900 mt-4 mb-4 italic text-center">
          Favorilerini görmek için giriş yapmalısın.
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/login")}
          className="bg-slate-900 px-8 py-3 rounded-full"
        >
          <Text className="text-white font-bold uppercase tracking-widest text-[11px]">
            Giriş Yap
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-beLogBeige"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchFavorites();
          }}
        />
      }
    >
      <View className="p-5">
        <View className="mb-6">
          <Text className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
            {t("saved")} <Text className="text-beLogRed">{t("posts")}</Text>
          </Text>
          <View className="h-1 w-12 bg-slate-900 mt-1" />
        </View>

        {favoritePosts.length > 0 ? (
          <PostList posts={favoritePosts} />
        ) : (
          <View className="py-20 items-center">
            <Text className="text-slate-400 font-serif italic text-center">
              {t("noSavedPosts")}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
