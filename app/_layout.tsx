///home/merve/BeLogMobile/app/_layout.tsx
import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import "../i18n";

import { useColorScheme } from "@/components/useColorScheme";
import { Share } from "react-native";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  const router = useRouter();

  const onShare = async () => {
    try {
      await Share.share({
        message: "Be Log. üzerinden bu harika yazıyı okumalısın!",
        // url: 'https://thebelog.com/...' (İleride slug ile dinamikleştiririz)
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Blog Detay Sayfası Konfigürasyonu */}
        <Stack.Screen
          name="blog/[slug]"
          options={{
            headerTitle: "",
            headerShown: false,
            headerStyle: { backgroundColor: "#f5f3ea" },
            headerTintColor: "#0f172a",
            headerShadowVisible: false,
          }}
        />

        <Stack.Screen
          name="login"
          options={{
            presentation: "modal",
            headerTitle: "Sign In",
            headerStyle: { backgroundColor: "#f5f3ea" },
            headerTintColor: "#0f172a",
            headerShadowVisible: false,
          }}
        />

        <Stack.Screen
          name="search"
          options={{
            headerShown: false, // Varsayılan header'ı kapatıyoruz
            animation: "fade", // Daha yumuşak bir geçiş
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
