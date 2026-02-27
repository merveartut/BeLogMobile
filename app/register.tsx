import { useRouter } from "expo-router";
import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RegisterScreen() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const router = useRouter();

  const handleRegister = async () => {
    if (form.password !== form.confirm) {
      alert("Şifreler eşleşmiyor!");
      return;
    }
    // API isteği buraya (fetch /api/register)
    // Başarılıysa router.push("/login")
  };

  return (
    <SafeAreaView className="flex-1 bg-beLogBeige">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        className="px-6"
      >
        <View className="bg-white p-8 rounded-[40px] border border-slate-100">
          <Text className="text-3xl font-black text-slate-900 mb-6">
            Join Us<Text className="text-beLogRed">.</Text>
          </Text>

          <TextInput
            placeholder="Full Name"
            onChangeText={(v) => setForm({ ...form, name: v })}
            className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4"
          />
          <TextInput
            placeholder="Email"
            keyboardType="email-address"
            onChangeText={(v) => setForm({ ...form, email: v })}
            className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4"
          />
          <TextInput
            placeholder="Password"
            secureTextEntry
            onChangeText={(v) => setForm({ ...form, password: v })}
            className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4"
          />
          <TextInput
            placeholder="Retype Password"
            secureTextEntry
            onChangeText={(v) => setForm({ ...form, confirm: v })}
            className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6"
          />

          <TouchableOpacity
            onPress={handleRegister}
            className="bg-slate-900 p-5 rounded-2xl"
          >
            <Text className="text-white text-center font-bold text-lg">
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
