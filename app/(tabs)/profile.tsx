import AsyncStorage from "@react-native-async-storage/async-storage";
import { Href, Link, useFocusEffect, useRouter } from "expo-router";
import { t } from "i18next";
import { BookOpen, Clock, PenSquare, Trash2 } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const cardWidth = (width - 48 - 15) / 2; // 24px padding-x baz alınarak

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  // HTML ve Görsel yardımcıları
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

  const fetchData = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (!userData) {
        setUser(null);
        setPosts([]);
        setLoading(false);
        return;
      }
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      const res = await fetch(
        `https://www.thebelog.com/api/posts?author=${parsedUser.name}`,
      );
      const data = await res.json();
      setPosts(data);
    } catch (error) {
      console.error("Profile Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, []),
  );

  const handleDelete = (postId: string, postTitle: string) => {
    Alert.alert("Yazıyı Sil", `"${postTitle}" silinsin mi?`, [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          setDeletingId(postId);
          try {
            const res = await fetch(
              `https://www.thebelog.com/api/posts/${postId}`,
              { method: "DELETE" },
            );
            if (res.ok) setPosts((prev) => prev.filter((p) => p.id !== postId));
          } catch (error) {
            Alert.alert("Hata", "Silinemedi.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  if (loading)
    return (
      <View className="flex-1 bg-beLogBeige justify-center">
        <ActivityIndicator color="#f92743" />
      </View>
    );

  if (!user) {
    return (
      <View className="flex-1 bg-beLogBeige justify-center items-center px-10">
        <Text className="text-xl font-black text-slate-900 mb-4 italic">
          Kayıtlar kapalı.
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/login")}
          className="bg-slate-900 px-8 py-3 rounded-full"
        >
          <Text className="text-white font-bold">Giriş Yap</Text>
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
            fetchData();
          }}
        />
      }
    >
      <View className="p-6">
        {/* Profile Header */}
        <View className="flex-row items-center gap-5 bg-white/40 p-6 rounded-[32px] mb-8 border border-white/20">
          <View className="w-16 h-16 rounded-full bg-beLogRed items-center justify-center shadow-lg">
            <Text className="text-2xl text-white font-black">
              {user.name?.charAt(0)}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-2xl font-black text-slate-900 italic tracking-tighter">
              {user.name}
            </Text>
            <View className="flex-row items-center mt-2">
              <BookOpen size={14} color="#f92743" />
              <Text className="text-[10px] font-bold text-beLogRed uppercase ml-1">
                {posts.length} {t("postPublished")}
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-lg font-black text-slate-900 mb-2 uppercase tracking-widest">
          Yazılarım
        </Text>

        {/* Card Grid */}
        <View className="flex-row flex-wrap justify-between">
          {posts.map((post) => {
            const displayImage = post.imageUrl || getFirstImage(post.content);
            const isDeleting = deletingId === post.id;

            return (
              <View
                key={post.id}
                style={{ width: cardWidth }}
                className="mb-5 relative"
              >
                <Link href={`/blog/${post.slug}` as Href} asChild>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    className="bg-white/70 rounded-[24px] border border-slate-200/60 overflow-hidden shadow-sm h-64"
                  >
                    {/* Image Section */}
                    <View className="w-full h-28 bg-slate-100">
                      {displayImage ? (
                        <Image
                          source={{ uri: displayImage }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-full h-full bg-[#fdfdfb] p-3">
                          <Text
                            numberOfLines={5}
                            className="text-[8px] text-slate-400 font-serif italic"
                          >
                            {stripHtml(post.content)}
                          </Text>
                        </View>
                      )}
                      {isDeleting && (
                        <View className="absolute inset-0 bg-white/80 items-center justify-center">
                          <ActivityIndicator size="small" color="#f92743" />
                        </View>
                      )}
                    </View>

                    {/* Content Section */}
                    <View className="p-3 flex-1 justify-between">
                      <Text
                        numberOfLines={2}
                        className="text-xs font-black text-slate-900 italic leading-tight mb-1"
                      >
                        {post.title}
                      </Text>

                      <View className="flex-row items-center">
                        <Clock size={10} color="#94a3b8" />
                        <Text className="text-[9px] text-slate-400 ml-1">
                          {new Date(post.createdAt).toLocaleDateString("tr-TR")}
                        </Text>
                      </View>

                      {/* Action Buttons */}
                      <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100 mt-2">
                        <TouchableOpacity
                          onPress={() =>
                            router.push(`/editor?slug=${post.slug}`)
                          }
                          className="p-2 bg-slate-100 rounded-full"
                        >
                          <PenSquare size={14} color="#0f172a" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDelete(post.id, post.title)}
                          className="p-2 bg-red-50 rounded-full"
                        >
                          <Trash2 size={14} color="#f92743" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Link>
              </View>
            );
          })}
        </View>

        {posts.length === 0 && (
          <View className="py-20 items-center">
            <Text className="text-slate-400 italic">
              Henüz bir kayıt yok...
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
