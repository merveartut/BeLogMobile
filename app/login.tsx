import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { AlertCircle, Eye, EyeOff } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("https://www.thebelog.com/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem("user", JSON.stringify(data));
        router.replace("/(tabs)");
      } else {
        setError(data.error || "Hatalı bilgiler.");
      }
    } catch (err) {
      setError("Bağlantı hatası oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-beLogBeige">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          // ÇÖZÜM BURADA: justifyContent ve padding'i buraya taşıyoruz
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 32,
          }}
          className="flex-1"
        >
          {/* Header Section */}
          <View className="mb-12 mt-10">
            <Text className="text-5xl font-black text-slate-900 tracking-tighter mb-2 italic">
              Welcome<Text className="text-beLogRed">.</Text>
            </Text>
            <Text className="text-slate-500 text-base font-medium">
              The typewriter is ready for your story.
            </Text>
          </View>

          {/* Error Message */}
          {error && (
            <View className="mb-8 p-4 bg-red-100/50 rounded-2xl flex-row items-center border border-red-200">
              <AlertCircle size={20} color="#f92743" />
              <Text className="text-red-600 text-xs font-bold ml-3 flex-1">
                {error}
              </Text>
            </View>
          )}

          {/* Form Fields */}
          <View>
            <View className="mb-6">
              <Text className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">
                Email Address
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                className="bg-white/60 p-5 rounded-[24px] border border-slate-200/60 text-slate-900 text-base"
                style={{
                  height: 64, // Kutunun toplam yüksekliğini sabitleyerek kontrolü ele alıyoruz
                  textAlignVertical: "center",
                  includeFontPadding: false,
                  // iOS'te bazen lineHeight kesilmeye sebep olur, bunu 1 yaparak metni serbest bırakıyoruz
                  lineHeight: 0,
                }}
                placeholder="xyz@mail.com"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View className="mb-8">
              <Text className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">
                Password
              </Text>
              <View className="relative">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  className="bg-white/60 p-5 rounded-[24px] border border-slate-200/60 text-slate-900 text-base pr-14"
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-5"
                >
                  {showPassword ? (
                    <EyeOff size={22} color="#f92743" />
                  ) : (
                    <Eye size={22} color="#94a3b8" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push("/forgot-password")}
              className="self-end mb-8 -mt-4 mr-2"
            >
              <Text className="text-slate-400 text-xs font-bold italic">
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
              className="bg-slate-900 p-5 rounded-[24px] flex-row justify-center items-center shadow-xl shadow-slate-400/30"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-black text-lg tracking-tight">
                  Sign In
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer Link */}
          <TouchableOpacity
            onPress={() => router.push("/register")}
            className="mt-12 py-4"
          >
            <Text className="text-center text-slate-500 text-sm font-medium">
              Don't have an account?{" "}
              <Text className="text-beLogRed font-black">Join the club</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
