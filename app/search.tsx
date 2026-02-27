import { useRouter } from "expo-router";
import { Search as SearchIcon, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, SafeAreaView, TextInput, View } from "react-native";

export default function SearchScreen() {
  const [searchValue, setSearchValue] = useState("");
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-beLogBeige">
      <View className="flex-row items-center p-4 bg-white border-b border-slate-200">
        <SearchIcon size={20} color="#94a3b8" />
        <TextInput
          autoFocus
          placeholder="Type to search..."
          className="flex-1 ml-3 font-mono text-lg"
          value={searchValue}
          onChangeText={setSearchValue}
        />
        <Pressable onPress={() => router.back()}>
          <X size={24} color="#94a3b8" />
        </Pressable>
      </View>

      {/* Burada FilteredPostList'e benzer bir yapı kurup 
          searchValue ile fetch atabilirsin */}
    </SafeAreaView>
  );
}
