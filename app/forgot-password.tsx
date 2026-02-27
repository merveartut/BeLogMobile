///home/merve/BeLogMobile/app/forgot-password.tsx

import { useRouter } from "expo-router";
import { ArrowLeft, CheckCircle2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const router = useRouter();

  const handleReset = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const response = await fetch(
        "https://www.thebelog.com/api/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      console.log(response.ok);
      if (response.ok) {
        setSent(true);
      }
    } catch (err) {
      console.log("Sıfırlama hatası:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-beLogBeige">
      <View className="px-8 pt-6">
        <TouchableOpacity onPress={() => router.back()} className="mb-8">
          <ArrowLeft size={28} color="#0f172a" />
        </TouchableOpacity>

        {!sent ? (
          <>
            <Text className="text-4xl font-black text-slate-900 italic mb-4">
              Lost the key<Text className="text-beLogRed">?</Text>
            </Text>
            <Text className="text-slate-500 text-base mb-10 leading-6">
              Don't worry. Enter your email and we'll send you a recovery link.
            </Text>

            <View className="mb-8">
              <Text className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">
                Email Address
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                className="bg-white/60 p-5 rounded-[24px] border border-slate-200/60 text-slate-900 text-base"
                placeholder="xyz@mail.com"
                keyboardType="email-address"
                autoCapitalize="none"
                style={{
                  height: 64, // Kutunun toplam yüksekliğini sabitleyerek kontrolü ele alıyoruz
                  textAlignVertical: "center",
                  includeFontPadding: false,
                  // iOS'te bazen lineHeight kesilmeye sebep olur, bunu 1 yaparak metni serbest bırakıyoruz
                  lineHeight: 0,
                }}
              />
            </View>

            <TouchableOpacity
              onPress={handleReset}
              disabled={loading}
              className="bg-slate-900 p-5 rounded-[24px] items-center"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-black text-lg">Send Link</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <View className="items-center py-10">
            <CheckCircle2 size={80} color="#f92743" />
            <Text className="text-2xl font-black text-slate-900 mt-8 mb-4">
              Mail Sent!
            </Text>
            <Text className="text-center text-slate-500 leading-6 mb-10">
              Check your inbox. We've sent instructions to reset your password.
            </Text>
            <TouchableOpacity
              onPress={() => {
                if (router.canGoBack()) {
                  router.back(); // En temiz yol: Geldiğin ekrana (Login) geri dön
                } else {
                  router.replace("/login"); // Eğer doğrudan bu linke tıklandıysa güvenli liman
                }
              }}
              className="bg-slate-900 px-10 py-5 rounded-full"
            >
              <Text className="text-white font-bold">Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
