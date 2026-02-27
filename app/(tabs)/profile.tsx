import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { BookOpen, PenSquare, Trash2 } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

      // Web'deki mantıkla yazarı filtreleyerek getiriyoruz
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
    Alert.alert(
      "Yazıyı Sil",
      `"${postTitle}" başlıklı yazıyı kalıcı olarak silmek istediğine emin misin?`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            setDeletingId(postId); // 💡 Silme işlemini başlat (Loading'i tetikle)
            try {
              const res = await fetch(
                `https://www.thebelog.com/api/posts/${postId}`,
                {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                },
              );

              if (res.ok) {
                setPosts((prev) => prev.filter((p) => p.id !== postId));
              } else {
                const errorData = await res.json();
                Alert.alert(
                  "Hata",
                  errorData.error || "Silme isteği reddetti.",
                );
              }
            } catch (error) {
              Alert.alert("Hata", "Bağlantı sorunu oluştu.");
            } finally {
              setDeletingId(null); // 💡 İşlem bitti (Loading'i kaldır)
            }
          },
        },
      ],
    );
  };

  if (loading) return <ActivityIndicator className="flex-1" color="#f92743" />;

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
        <View className="flex-row flex-1 items-center gap-5 bg-white/40 p-6 rounded-[32px] mb-8">
          <View className="w-16 h-16 rounded-full bg-beLogRed items-center justify-center">
            <Text className="text-2xl text-white font-black">
              {user.name?.charAt(0)}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-2xl font-black text-slate-900 italic tracking-tighter">
              {user.name}
            </Text>
            <Text className="text-slate-500 text-xs">{user.email}</Text>
            <View className="flex-row items-center mt-2">
              <BookOpen size={14} color="#f92743" />
              <Text className="text-[10px] font-bold text-beLogRed uppercase ml-1">
                {posts.length} Yazı Yayınlandı
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-lg font-black text-slate-900 mb-5 uppercase tracking-widest">
          Yazılarım
        </Text>

        {/* User Posts List */}
        <View className="gap-4">
          {posts.map((post) => (
            <View
              key={post.id}
              className="bg-white/60 border border-[#dbd9ce] rounded-3xl p-4 flex-row items-center"
            >
              {deletingId === post.id ? (
                // 🔄 SİLİNME SIRASINDA GÖRÜNECEK LOADING
                <View className="flex-1 flex-row items-center justify-center py-2">
                  <ActivityIndicator size="small" color="#f92743" />
                  <Text className="ml-3 text-beLogRed font-bold italic">
                    Siliniyor...
                  </Text>
                </View>
              ) : (
                // ✅ NORMAL GÖRÜNÜM
                <>
                  <TouchableOpacity
                    className="flex-1 flex-row items-center"
                    onPress={() => router.push(`/blog/${post.slug}`)}
                  >
                    <View className="flex-1 pr-4">
                      <Text
                        numberOfLines={1}
                        className="font-bold text-slate-900 text-base"
                      >
                        {post.title}
                      </Text>
                      <Text className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                        {new Date(post.createdAt).toLocaleDateString("tr-TR")}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <View className="flex-row gap-2 border-l border-slate-100 pl-3">
                    <TouchableOpacity
                      onPress={() => router.push(`/editor?slug=${post.slug}`)}
                      className="p-2 bg-slate-50 rounded-full"
                    >
                      <PenSquare size={18} color="#64748b" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDelete(post.id, post.title)}
                      className="p-2 bg-red-50 rounded-full"
                    >
                      <Trash2 size={18} color="#f92743" />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          ))}

          {posts.length === 0 && (
            <Text className="text-center text-slate-400 italic py-10">
              Henüz bir yazı yazılmamış...
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
