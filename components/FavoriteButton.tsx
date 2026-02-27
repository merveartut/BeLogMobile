import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Alert, Text, TouchableOpacity } from "react-native";

interface FavoriteButtonProps {
  slug: string;
  initialCount: number;
  isInitiallyFavorited?: boolean;
  isCompact?: boolean;
}

export default function FavoriteButton({
  slug,
  initialCount,
  isInitiallyFavorited = false,
  isCompact = false,
}: FavoriteButtonProps) {
  const [isFavorited, setIsFavorited] = useState(isInitiallyFavorited);
  const [user, setUser] = useState<any>(null);
  const [count, setCount] = useState(initialCount);
  const [isLiking, setIsLiking] = useState(false);
  const router = useRouter();

  const checkUser = async () => {
    const userData = await AsyncStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      setUser(null);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      checkUser();
    }, []),
  );
  useEffect(() => {
    setIsFavorited(isInitiallyFavorited);
  }, [isInitiallyFavorited]);

  const handleFavorite = async () => {
    // 1. Giriş kontrolü
    if (!user) {
      router.push("/login");
      return;
    }

    if (isLiking) return;

    // Optimistic Update: Anında tepki ver
    const prevStatus = isFavorited;
    setIsFavorited(!prevStatus);
    setCount((prev) => (!prevStatus ? prev + 1 : prev - 1));
    setIsLiking(true);

    try {
      const res = await fetch(
        `https://www.thebelog.com/api/posts/${slug}/favorite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // ÖNEMLİ: Backend'de session olmadığı için emaili şimdilik body ile gönderiyoruz
            // veya ilerde Header'a Auth Token ekleyeceğiz.
          },
          body: JSON.stringify({ email: user.email }),
        },
      );

      if (!res.ok) throw new Error();
    } catch (error) {
      // Hata olursa eski haline döndür
      setIsFavorited(prevStatus);
      setCount((prev) => (prevStatus ? prev + 1 : prev - 1));
      Alert.alert("Hata", "Favori işlemi şu an gerçekleştirilemiyor.");
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleFavorite}
      activeOpacity={0.7}
      className={`flex-row items-center ${isCompact ? "p-1" : "bg-white/80 px-4 py-2 rounded-full border border-slate-100"}`}
    >
      <Heart
        size={isCompact ? 18 : 22}
        color={isFavorited ? "#f92743" : "#94a3b8"}
        fill={isFavorited ? "#f92743" : "transparent"}
      />
      {!isCompact && (
        <Text className="ml-2 font-bold text-slate-800">{count}</Text>
      )}
    </TouchableOpacity>
  );
}
