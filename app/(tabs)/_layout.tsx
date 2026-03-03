///home/merve/BeLogMobile/app/(tabs)/_layout.tsx

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, Tabs, useFocusEffect, useRouter } from "expo-router";
import {
  Heart,
  Languages,
  LogOut,
  Newspaper,
  PenSquare,
  Search,
  User,
} from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, Text, View } from "react-native";

export default function TabLayout() {
  const [user, setUser] = useState<any>();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const { t, i18n } = useTranslation();

  const toggleLanguage = async () => {
    const newLang = i18n.language === "tr" ? "en" : "tr";
    await i18n.changeLanguage(newLang);
    // Menüyü kapatmak istersen:
    setShowMenu(false);
  };

  const checkUser = async () => {
    const data = await AsyncStorage.getItem("user");
    setUser(data ? JSON.parse(data) : null);
  };

  useFocusEffect(
    React.useCallback(() => {
      checkUser();
    }, []),
  );

  const handleLogout = async () => {
    await AsyncStorage.removeItem("user");
    setUser(null);
    setShowMenu(false);
    router.replace("/");
  };

  const renderHeaderRight = () => (
    <View className="flex-row items-center mr-4 z-50">
      <Link href="/search" asChild>
        <Pressable className="p-2 active:scale-90">
          <Search size={24} color="#0f172a" />
        </Pressable>
      </Link>
      {user ? (
        <View className="relative">
          <Pressable
            onPress={() => setShowMenu(!showMenu)}
            className="ml-2 bg-beLogRed w-9 h-9 rounded-full items-center justify-center shadow-sm"
          >
            <Text className="text-white font-black text-sm">
              {user.name?.charAt(0)}
            </Text>
          </Pressable>
          {showMenu && (
            <View
              className="absolute right-0 top-11 bg-white border border-slate-900 rounded-2xl w-32 py-2 shadow-xl"
              style={{ zIndex: 999 }}
            >
              {/* Dil Değiştirme Butonu */}
              <Pressable
                onPress={toggleLanguage}
                className="flex-row items-center px-4 py-3 border-b border-slate-100 active:bg-slate-50"
              >
                <Languages size={16} color="#0f172a" />
                <Text className="ml-3 text-slate-900 font-bold text-xs uppercase tracking-tighter">
                  {i18n.language === "tr" ? "English" : "Türkçe"}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleLogout}
                className="flex-row items-center justify-center space-x-2 py-2 active:bg-slate-50"
              >
                <LogOut size={16} color="#ef4444" />
                <Text className="text-red-500 font-bold text-xs uppercase tracking-tighter">
                  Logout
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : (
        <Link href="/login" asChild>
          <Pressable className="ml-2 bg-slate-900 px-4 py-1.5 rounded-full active:scale-95">
            <Text className="text-white text-[11px] font-black uppercase tracking-widest">
              Join
            </Text>
          </Pressable>
        </Link>
      )}
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#f92743",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarShowLabel: false,
        headerRight: renderHeaderRight,
        tabBarStyle: {
          backgroundColor: "#f5f3ea",
          borderTopWidth: 0.5,
          borderTopColor: "#f5f3ea",
          height: Platform.OS === "ios" ? 88 : 68,
          paddingTop: 10,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerStyle: {
          backgroundColor: "#f5f3ea",
          borderBottomWidth: 0.5,
          borderBottomColor: "#f5f3ea",
        },
        headerTitleAlign: "left",
        headerTitle: () => (
          <Text className="text-2xl font-bold text-slate-900 tracking-tighter">
            Be Log<Text className="text-beLogRed">.</Text>
          </Text>
        ),
      }}
    >
      {/* 1. ANA SAYFA (FEED) */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View className={focused ? "border-b-2 border-beLogRed pb-1" : ""}>
              <Newspaper size={26} color={color} />
            </View>
          ),
        }}
      />

      {/* 2. FAVORİLERİM */}
      <Tabs.Screen
        name="favorites"
        listeners={{
          tabPress: (e) => {
            if (!user) {
              // 💡 Kullanıcı yoksa tab geçişini engelle ve yönlendir
              e.preventDefault();
              router.push("/login");
            }
          },
        }}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View className={focused ? "border-b-2 border-beLogRed pb-1" : ""}>
              <Heart size={26} color={color} />
            </View>
          ),
          headerTitle: () => (
            <Text className="text-2xl font-bold text-slate-900 tracking-tighter">
              Be Log<Text className="text-beLogRed">.</Text>
            </Text>
          ),
        }}
      />

      {/* 3. EDİTÖR (YAZI OLUŞTUR) */}
      <Tabs.Screen
        name="editor"
        listeners={{
          tabPress: (e) => {
            if (!user) {
              // 💡 Kullanıcı yoksa tab geçişini engelle ve yönlendir
              e.preventDefault();
              router.push("/login");
            }
          },
        }}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View
              className={`p-2 rounded-xl ${focused ? "bg-beLogRed" : "bg-slate-900"}`}
            >
              <PenSquare size={24} color="white" />
            </View>
          ),
          headerTitle: () => (
            <Text className="text-2xl font-bold text-slate-900 tracking-tighter">
              Be Log<Text className="text-beLogRed">.</Text>
            </Text>
          ),
        }}
      />

      {/* 4. PROFİL */}
      <Tabs.Screen
        name="profile"
        listeners={{
          tabPress: (e) => {
            if (!user) {
              // 💡 Kullanıcı yoksa tab geçişini engelle ve yönlendir
              e.preventDefault();
              router.push("/login");
            }
          },
        }}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View className={focused ? "border-b-2 border-beLogRed pb-1" : ""}>
              <User size={26} color={color} />
            </View>
          ),
          headerTitle: () => (
            <Text className="text-2xl font-bold text-slate-900 tracking-tighter">
              Be Log<Text className="text-beLogRed">.</Text>
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}
