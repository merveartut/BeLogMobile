import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Bold,
  ChevronDown,
  Heading1,
  Heading2,
  ImageIcon,
  Italic,
  List,
  Save,
  X, // Hashtag silmek için ikon
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

export default function BeLogNotesEditor() {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  // State Yönetimi
  const [title, setTitle] = useState("");
  const [tagInput, setTagInput] = useState(""); // Hashtag giriş alanı
  const [tags, setTags] = useState<string[]>([]); // Eklenen hashtag listesi
  const [contentHtml, setContentHtml] = useState("");
  const [activeStyles, setActiveStyles] = useState<string[]>([]);
  const [webViewHeight, setWebViewHeight] = useState(500);
  const [isSaving, setIsSaving] = useState(false);

  const keyboardHeight = useRef(new Animated.Value(0)).current;
  const toolbarOpacity = useRef(new Animated.Value(0)).current;
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const router = useRouter();
  const params = useLocalSearchParams(); // Next'teki useParams gibi
  const slug = params.slug; // "new" veya mevcut bir slug
  const isNew = slug === "new" || !slug;
  const isAddingTag = useRef(false);

  useEffect(() => {
    if (!isNew && slug) {
      const fetchPostData = async () => {
        try {
          const response = await fetch(
            `https://www.thebelog.com/api/posts/${slug}`,
          );
          const data = await response.json();

          if (data) {
            setTitle(data.title);
            setTags(data.categories || []);

            // Backend'den gelen EditorJS kılıflı veriyi HTML'e geri çeviriyoruz
            let htmlContent = data.content;
            try {
              const parsed = JSON.parse(data.content);
              if (parsed.blocks) {
                // EditorJS paragraph bloğundaki text'i al
                htmlContent = parsed.blocks
                  .map((b: any) => b.data.text)
                  .join("");
              }
            } catch (e) {
              // Eğer JSON değilse zaten saf HTML'dir, olduğu gibi kullan
            }

            setContentHtml(htmlContent);

            // 💡 KRİTİK: WebView'a içeriği basmak için script gönderiyoruz
            // WebView'ın yüklenmesi için kısa bir bekleme eklemek gerekebilir
            const injectScript = `
            (function() {
              const editor = document.getElementById('editor');
              if (editor) {
                editor.innerHTML = \`${htmlContent.replace(/`/g, "\\`").replace(/\${/g, "\\${")}\`;
                updateState();
              }
            })();
            true;
          `;

            // WebView referansı varsa ve sayfa yüklendiyse enjekte et
            setTimeout(() => {
              webViewRef.current?.injectJavaScript(injectScript);
            }, 1000);
          }
        } catch (error) {
          console.error("Yazı yükleme hatası:", error);
        }
      };

      fetchPostData();
    }
  }, [slug, isNew]);

  // Hashtag Ekleme Fonksiyonu
  const handleAddTag = () => {
    // Kilit aktifse veya input boşsa işlem yapma
    if (isAddingTag.current || !tagInput.trim()) return;

    // Kilidi devreye sok
    isAddingTag.current = true;

    // 1. İşlenecek metni al ve temizle (Başındaki # işaretlerini uçur)
    const cleanTag = tagInput.trim().replace(/^#+/, "");

    // 2. Eğer metin listede yoksa ekle
    if (cleanTag) {
      setTags((prev) => {
        if (prev.includes(cleanTag)) return prev; // Mükerrer kontrolü
        return [...prev, cleanTag];
      });
    }

    // 3. Inputu sıfırla ve kilidi kısa süre sonra aç
    setTagInput("");
    setTimeout(() => {
      isAddingTag.current = false;
    }, 100);
  };

  const CLOUDINARY_URL =
    "https://api.cloudinary.com/v1_1/ddzadcflo/image/upload";
  const UPLOAD_PRESET = "belogImages";

  const insertImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.4, // 💡 Boyutu küçülttük
      allowsEditing: true, // Kullanıcıya kırpma şansı vererek gereksiz piksellerden kurtulabiliriz
    });

    if (!result.canceled && result.assets[0].uri) {
      setIsSaving(true);

      try {
        // 💡 ÇÖZÜM: Base64 yerine Blob (Dosya) olarak gönderim
        const fileUri = result.assets[0].uri;
        const formData = new FormData();

        formData.append("file", {
          uri: fileUri,
          type: "image/jpeg",
          name: "upload.jpg",
        } as any);

        formData.append("upload_preset", UPLOAD_PRESET);

        const response = await fetch(CLOUDINARY_URL, {
          method: "POST",
          body: formData,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        const data = await response.json();
        // Cloudinary'den görseli alırken 'w_600' kullanarak bant genişliğini koruyalım
        const imageUrl = data.secure_url.replace(
          "/upload/",
          "/upload/w_600,q_auto,f_auto/",
        );

        if (!imageUrl) throw new Error("Görsel yüklenemedi.");

        const script = `
        (function() {
          var img = document.createElement('img');
          img.src = '${imageUrl}';
          img.style.width = '65%';
          img.style.display = 'block';
          img.style.margin = '20px auto';
          img.style.borderRadius = '16px';
          
          var editor = document.getElementById('editor');
          editor.focus();
          
          var sel = window.getSelection();
          if (sel.rangeCount > 0) {
            var range = sel.getRangeAt(0);
            range.insertNode(img);
          } else {
            editor.appendChild(img);
          }
          updateState();
        })();
        true;
      `;
        webViewRef.current?.injectJavaScript(script);
      } catch (error) {
        console.error("Cloudinary Hatası:", error);
        Alert.alert("Hata", "Görsel yüklenirken bir sorun oluştu.");
      } finally {
        setIsSaving(false);
      }
    }
  };
  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, (e) => {
      setIsKeyboardVisible(true);
      Animated.parallel([
        Animated.timing(keyboardHeight, {
          duration: e.duration || 250,
          toValue:
            Platform.OS === "ios"
              ? e.endCoordinates.height - 80
              : e.endCoordinates.height,
          useNativeDriver: false,
        }),
        Animated.timing(toolbarOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    });

    const hideSubscription = Keyboard.addListener(hideEvent, (e) => {
      setIsKeyboardVisible(false);
      Animated.parallel([
        Animated.timing(keyboardHeight, {
          duration: e.duration || 250,
          toValue: 0,
          useNativeDriver: false,
        }),
        Animated.timing(toolbarOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [insets.bottom]);

  const format = (command: string, value: string | null = null) => {
    const script = `document.execCommand('${command}', false, ${value ? `'${value}'` : "null"}); updateState(); true;`;
    webViewRef.current?.injectJavaScript(script);
  };

  const onMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "CONTENT_CHANGE") {
        setContentHtml(data.content);
        if (data.height) setWebViewHeight(data.height + 50);
      }
      if (data.type === "SELECTION_CHANGE") setActiveStyles(data.styles);
      if (data.type === "CLOSE_KEYBOARD") dismissKeyboard();
    } catch (e) {}
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
    webViewRef.current?.injectJavaScript(
      `document.activeElement.blur(); true;`,
    );
  };

  const handleSubmit = async () => {
    // 1. Validasyon: Boş kağıda daktilo vurulmaz
    if (!title.trim() || !contentHtml.trim()) {
      Alert.alert(
        "Eksik Bilgi",
        "Lütfen bir başlık ve hikaye içeriği ekleyin.",
      );
      return;
    }

    setIsSaving(true);

    try {
      const userData = await AsyncStorage.getItem("user"); // "user" senin sakladığın key olmalı
      const user = userData ? JSON.parse(userData) : null;

      // Giriş yapmamışsa uyar
      if (!user && !user?.name) {
        router.push("/login");
        setIsSaving(false);
        return;
      }

      const apiUrl = `https://www.thebelog.com/api/posts${isNew ? "" : `/${slug}`}`;

      const response = await fetch(apiUrl, {
        method: isNew ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          // Eğer login gerekiyorsa buraya Auth token eklememiz gerekecek
        },
        body: JSON.stringify({
          title: title,
          categories: tags,
          content: contentHtml, // Saf HTML olarak gönderilir
          author: user.name, // Session entegre edilince dinamikleşir
          imageUrl: "",
        }),
      });

      // Response'u text olarak oku (Eğer JSON değilse hata mesajını görebilmek için)
      const responseData = await response.json().catch(() => null);

      if (response.ok) {
        Alert.alert("Başarılı", "Hikayen daktilodan çıktı ve yayına alındı!", [
          { text: "Tamam", onPress: () => router.replace("/") },
        ]);
      } else {
        console.error("Server Hatası:", responseData);
        throw new Error(responseData?.message || "Sunucu veriyi kabul etmedi.");
      }
    } catch (error) {
      console.error("Kayıt hatası detayı:", error);
      Alert.alert(
        "Eyvah!",
        `Kayıt sırasında bir hata oluştu: ${error.message}`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  const editorTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
      <style>
        body { 
          font-family: -apple-system; 
          padding: 25px; 
          background-color: white; /* Sayfa beyaz olmalı */
          font-size: 19px; 
          line-height: 1.6; 
          color: #1a1a1a; 
          margin: 0; 
          overflow-x: hidden; 
        }
        #editor { 
          min-height: 450px; 
          outline: none; 
          padding-bottom: 100px; 
        }
      img { max-width: 85%; height: auto; display: block; margin: 20px auto; border-radius: 12px; object-fit: contain; }
        [contenteditable]:empty:before { content: attr(placeholder); color: #94a3b8; font-style: italic; }
      </style>
    </head>
    <body>
      <div id="editor" contenteditable="true" spellcheck="false" placeholder="Yazmaya başla..."></div>
      <script>
        const editor = document.getElementById('editor');
        function updateState() {
          const height = Math.max(document.body.scrollHeight, document.documentElement.offsetHeight);
          const styles = [];
          if (document.queryCommandState('bold')) styles.push('bold');
          if (document.queryCommandState('italic')) styles.push('italic');
          if (document.queryCommandState('insertUnorderedList')) styles.push('list');
          const blockType = document.queryCommandValue('formatBlock');
          if (blockType === 'h1') styles.push('h1');
          if (blockType === 'h2') styles.push('h2');
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SELECTION_CHANGE', styles: styles }));
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CONTENT_CHANGE', content: editor.innerHTML, height: height }));
        }
        editor.addEventListener('input', updateState);
        document.addEventListener('selectionchange', updateState);
      </script>
    </body>
    </html>
  `;

  return (
    <View className="flex-1 bg-beLogBeige">
      <View className="py-4 px-6 flex-row justify-between items-center border-b border-slate-200 bg-white/50 z-10">
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="font-black italic uppercase tracking-tighter text-slate-900">
          {isNew ? "New Story" : "Edit Story"}
        </Text>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSaving}
          className="bg-[#f92743] px-4 py-2 rounded-full flex-row items-center space-x-2"
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <Save size={18} color="white" />
              <Text className="text-white font-bold ml-1">Save</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title & Hashtag Area */}
        <View className="bg-beLogBeige p-6 border-b border-slate-100">
          <TextInput
            multiline
            placeholder="Başlık..."
            className="text-3xl font-serif italic mb-4 text-slate-900 border-b border-zinc-400"
            value={title}
            onChangeText={setTitle}
          />

          {/* Eklenen Hashtagler */}
          <View className="flex-row flex-wrap mb-2">
            {tags.map((tag, index) => (
              <View
                key={index}
                className="bg-slate-900 px-3 py-1 rounded-full flex-row items-center mr-2 mb-2 "
              >
                <Text className="text-white font-bold text-xs">#</Text>
                <Text className="text-white text-xs font-medium ml-0.5">
                  {tag}
                </Text>
                <TouchableOpacity
                  onPress={() => setTags(tags.filter((_, i) => i !== index))}
                  className="ml-2"
                >
                  <X size={12} color="#ffff" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Hashtag Giriş */}
          <View className="mb-2">
            {/* Hashtag Giriş Alanı */}
            <TextInput
              placeholder="Add new category"
              className="text-sm font-medium text-beLogRed py-1 border-b border-zinc-400"
              value={tagInput}
              onChangeText={(text) => {
                // 💡 ÇÖZÜM: Boşluk karakterini burada yakala ve handleAddTag'i çağır
                if (text.endsWith(" ")) {
                  handleAddTag();
                } else {
                  setTagInput(text);
                }
              }}
              // Enter tuşuna basıldığında ekle
              onSubmitEditing={() => handleAddTag()}
              autoCapitalize="none"
              autoCorrect={false}
              blurOnSubmit={false}
              // Önceki onChange ve onKeyPress karmaşasını kaldırıyoruz
            />
          </View>
        </View>

        <View
          className="mx-4 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
          style={{
            height: Math.max(webViewHeight, 500),
            // Android için gölge desteği
            elevation: 2,
          }}
        >
          <WebView
            ref={webViewRef}
            source={{ html: editorTemplate }}
            onMessage={onMessage}
            scrollEnabled={false}
            className="flex-1"
            // WebView'ın kendi arka planını şeffaf yapıyoruz ki bizim View stilimiz görünsün
            style={{ backgroundColor: "transparent" }}
            containerStyle={{ backgroundColor: "transparent" }}
            hideKeyboardAccessoryView={true}
          />
        </View>
        <View style={{ height: 200 }} />
      </ScrollView>

      {/* Toolbar (Gizlenebilir) */}
      <Animated.View
        pointerEvents={isKeyboardVisible ? "auto" : "none"}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: keyboardHeight,
          opacity: toolbarOpacity,
        }}
      >
        <View className="bg-white px-4 py-3 flex-row justify-around items-center border-t border-slate-200 shadow-sm">
          <TouchableOpacity
            onPress={dismissKeyboard}
            className="p-2 bg-slate-100 rounded-full"
          >
            <ChevronDown size={20} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              format("formatBlock", activeStyles.includes("h1") ? "p" : "h1")
            }
          >
            <Heading1
              size={22}
              color={activeStyles.includes("h1") ? "#f92743" : "#1a1a1a"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              format("formatBlock", activeStyles.includes("h2") ? "p" : "h2")
            }
          >
            <Heading2
              size={22}
              color={activeStyles.includes("h2") ? "#f92743" : "#1a1a1a"}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => format("bold")}>
            <Bold
              size={20}
              color={activeStyles.includes("bold") ? "#f92743" : "#1a1a1a"}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => format("italic")}>
            <Italic
              size={20}
              color={activeStyles.includes("italic") ? "#f92743" : "#1a1a1a"}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => format("insertUnorderedList")}>
            <List
              size={22}
              color={activeStyles.includes("list") ? "#f92743" : "#1a1a1a"}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={insertImage}>
            <ImageIcon size={22} color="#f92743" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}
