import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator, Alert, Image, ImageBackground, SafeAreaView,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import { API_KEYS, URLS, getTheme } from "../constants/theme"; // Import getTheme

export default function MovieScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams();
  const [isDark, setIsDark] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isFavTab, setIsFavTab] = useState(false);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadInitData = async () => {
        const savedTheme = await AsyncStorage.getItem('app_theme');
        setIsDark(savedTheme === 'light' ? false : true);

        const userStr = await AsyncStorage.getItem('currentUser');
        if (userStr) {
          const parsedUser = JSON.parse(userStr);
          setUser(parsedUser);
          const userFavKey = `favorites_${parsedUser.username}`;
          const savedFavs = await AsyncStorage.getItem(userFavKey);
          setFavorites(savedFavs ? JSON.parse(savedFavs) : []);
        } else {
          setUser(null);
          setFavorites([]);
        }
      };
      loadInitData();
    }, [])
  );

  useEffect(() => {
    if (tab === 'fav') setIsFavTab(true);
    else if (tab === 'search') setIsFavTab(false);
    fetchByGenre(28); 
  }, [tab]);

  const theme = getTheme(isDark); // Gọi hàm lấy Theme

  const requireLogin = () => {
    Alert.alert("Yêu cầu đăng nhập", "Bạn cần đăng nhập để sử dụng chức năng này.", [
      { text: "Hủy", style: "cancel" },
      { text: "Đăng nhập ngay", onPress: () => router.replace("/") }
    ]);
  };

  const searchMovies = async () => {
    if (!user) return requireLogin();
    if (!search.trim()) return;
    setIsFavTab(false);
    setLoading(true);
    try {
      const res = await fetch(`${URLS.MOVIE}/search/movie?api_key=${API_KEYS.MOVIE}&query=${search}&language=vi-VN`);
      const data = await res.json();
      setMovies(data.results);
    } catch (e) { Alert.alert("Lỗi tải phim!"); }
    finally { setLoading(false); }
  };

  const fetchByGenre = async (genreId: number) => {
    setIsFavTab(false);
    setLoading(true);
    setSearch(""); 
    try {
      const res = await fetch(`${URLS.MOVIE}/discover/movie?api_key=${API_KEYS.MOVIE}&with_genres=${genreId}&language=vi-VN`);
      const data = await res.json();
      setMovies(data.results);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  const handleMovieClick = (item: any) => {
    if (!user) return requireLogin();
    router.push({ pathname: "/movie-detail", params: { movieData: JSON.stringify(item) } });
  };

  const handleFavTabClick = () => {
    if (!user) return requireLogin();
    setIsFavTab(true);
  };

  const displayData = isFavTab ? favorites : movies;
  const genres = [
    { id: 28, name: "Hành động" }, { id: 12, name: "Phiêu lưu" }, { id: 16, name: "Hoạt hình" },
    { id: 35, name: "Hài hước" }, { id: 27, name: "Kinh dị" }, { id: 10749, name: "Lãng mạn" },
  ];

  return (
    <ImageBackground source={require("../img/5239837_image.jpg")} style={styles.bg}>
      <SafeAreaView style={styles.container}>
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={{ flex: 1 }}>
            {!isFavTab ? (
              <>
                <Text style={[styles.title, { color: theme.text }]}>TÌM KIẾM PHIM</Text>
                <View style={styles.searchRow}>
                  <TextInput 
                    style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border, borderWidth: 1 }]}
                    placeholder="Nhập tên phim..." placeholderTextColor={theme.subText}
                    value={search} onChangeText={setSearch}
                    onFocus={() => { if(!user) { requireLogin(); } }}
                  />
                  <TouchableOpacity style={styles.searchBtn} onPress={searchMovies}>
                    <Text style={styles.searchBtnText}>TÌM</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.genreContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {genres.map((g) => (
                      <TouchableOpacity key={g.id} style={[styles.genreItem, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => fetchByGenre(g.id)}>
                        <Text style={[styles.genreText, { color: theme.text }]}>{g.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            ) : (
              <Text style={[styles.title, { color: theme.text }]}>PHIM YÊU THÍCH</Text>
            )}

            {loading ? <ActivityIndicator color="#00E5FF" size="large" /> : (
              <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                {displayData.map((item: any) => (
                  <TouchableOpacity key={item.id} style={[styles.movieCard, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}
                    onPress={() => handleMovieClick(item)}
                  >
                    <Image source={{ uri: `${URLS.MOVIE_IMG}${item.poster_path}` }} style={styles.poster} />
                    <View style={styles.info}>
                      <Text style={[styles.movieTitle, { color: theme.text }]}>{item.title}</Text>
                      <Text style={[styles.movieDate, { color: theme.text }]}>📅 {item.release_date}</Text>
                      <Text style={[styles.movieRate, { color: theme.text }]}>⭐ {item.vote_average}/10</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                {displayData.length === 0 && !loading && <Text style={{ color: theme.text, textAlign: 'center', marginTop: 20 }}>Không có dữ liệu</Text>}
              </ScrollView>
            )}
          </View>

          <View style={[styles.bottomNav, { backgroundColor: theme.navBg, borderTopWidth: 1, borderColor: theme.border }]}>
            <TouchableOpacity style={styles.navItem} onPress={() => setIsFavTab(false)}>
              <Text style={[styles.navIcon, !isFavTab && { color: "#00E5FF" }]}>🎬</Text>
              <Text style={[styles.navText, !isFavTab ? { color: "#00E5FF" } : { color: theme.text }]}>PHIM</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={handleFavTabClick}>
              <Text style={[styles.navIcon, isFavTab && { color: "#00E5FF" }]}>❤️</Text>
              <Text style={[styles.navText, isFavTab ? { color: "#00E5FF" } : { color: theme.text }]}>YÊU THÍCH</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => router.push(user ? "/profile" : "/")}>
              <Text style={[styles.navIcon, { color: theme.text }]}>👤</Text>
              <Text style={[styles.navText, { color: theme.text }]}>{user ? "PROFILE" : "LOGIN"}</Text>
            </TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 }, container: { flex: 1 }, overlay: { flex: 1, padding: 20, paddingTop: 40 },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 20, letterSpacing: 1 },
  searchRow: { flexDirection: "row", marginBottom: 20 },
  input: { flex: 1, height: 45, borderRadius: 10, paddingHorizontal: 15 },
  searchBtn: { backgroundColor: "#00E5FF", marginLeft: 10, paddingHorizontal: 20, justifyContent: "center", borderRadius: 10 },
  searchBtnText: { fontWeight: "bold", color: "#000" },
  genreContainer: { marginBottom: 20, height: 40 },
  genreItem: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 10, borderWidth: 1, justifyContent: 'center' },
  genreText: { fontSize: 13, fontWeight: "600" },
  movieCard: { flexDirection: "row", padding: 12, borderRadius: 15, marginBottom: 15 },
  poster: { width: 80, height: 120, borderRadius: 8 },
  info: { flex: 1, marginLeft: 15, justifyContent: "center" },
  movieTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 5 },
  movieDate: { fontSize: 13, opacity: 0.8 },
  movieRate: { fontSize: 14, fontWeight: "bold", marginTop: 5 },
  bottomNav: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 12, position: 'absolute', bottom:0, left: 0, right: 0 },
  navItem: { alignItems: "center" }, navIcon: { fontSize: 20}, navText: { fontSize: 10, fontWeight: "bold", marginTop: 4, marginBottom: 5 }
});