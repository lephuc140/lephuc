import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator, Image, ImageBackground, ScrollView, StyleSheet,
  Text, TouchableOpacity, View
} from "react-native";
import { API_KEYS, URLS, getTheme } from "../constants/theme"; // Import getTheme

export default function MovieDetail() {
  const router = useRouter();
  const { movieData } = useLocalSearchParams();
  const movie = movieData ? JSON.parse(movieData as string) : null;
  const [loading, setLoading] = useState(true);
  const [runtime, setRuntime] = useState<number | null>(null);
  const [cast, setCast] = useState<any[]>([]);
  const [isFav, setIsFav] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [user, setUser] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      const loadConfig = async () => {
        const savedTheme = await AsyncStorage.getItem('app_theme');
        setIsDark(savedTheme === 'light' ? false : true);

        const userStr = await AsyncStorage.getItem('currentUser');
        if (userStr) setUser(JSON.parse(userStr));
      };
      loadConfig();
    }, [])
  );

  const theme = getTheme(isDark); // Gọi Theme

  const getUserKey = async () => {
    const userStr = await AsyncStorage.getItem('currentUser');
    if (userStr) {
      const u = JSON.parse(userStr);
      return `favorites_${u.username}`;
    }
    return null;
  };

  useEffect(() => {
    if (!movie) return;
    const fetchExtraDetails = async () => {
      try {
        const userFavKey = await getUserKey();
        if (userFavKey) {
            const savedFavs = await AsyncStorage.getItem(userFavKey);
            if (savedFavs) {
            const list = JSON.parse(savedFavs);
            setIsFav((list || []).some((item: any) => item.id === movie.id));
            }
        }
        
        const detailRes = await fetch(`${URLS.MOVIE}/movie/${movie.id}?api_key=${API_KEYS.MOVIE}&language=vi-VN`);
        const detailData = await detailRes.json();
        setRuntime(detailData.runtime);
        
        const creditRes = await fetch(`${URLS.MOVIE}/movie/${movie.id}/credits?api_key=${API_KEYS.MOVIE}&language=vi-VN`);
        const creditData = await creditRes.json();
        setCast(creditData.cast ? creditData.cast.slice(0, 10) : []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchExtraDetails();
  }, [movie?.id]);

  const toggleFavorite = async () => {
    if (!movie) return;
    try {
      const userFavKey = await getUserKey();
      if (!userFavKey) return; 
      const savedFavs = await AsyncStorage.getItem(userFavKey);
      let list = savedFavs ? JSON.parse(savedFavs) : [];
      
      if (isFav) {
        list = list.filter((item: any) => item.id !== movie.id);
      } else {
        list.push(movie);
      }
      await AsyncStorage.setItem(userFavKey, JSON.stringify(list));
      setIsFav(!isFav);
    } catch (e) { console.error(e); }
  };

  if (!movie) return <View style={[styles.overlay, {backgroundColor: theme.overlay}]}><Text style={{color: theme.text}}>Lỗi dữ liệu</Text></View>;

  return (
    <ImageBackground source={{ uri: `${URLS.MOVIE_IMG}${movie.backdrop_path}` }} style={styles.bg}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← QUAY LẠI</Text>
        </TouchableOpacity>

        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          <View style={styles.scrollContent}>
            <Image source={{ uri: `${URLS.MOVIE_IMG}${movie.poster_path}` }} style={styles.mainPoster} />
            <View style={styles.detailCard}>
              <Text style={[styles.title, { color: theme.text }]}>{movie.title}</Text>
              <View style={styles.row}>
                <Text style={styles.info}>📅 {movie.release_date}</Text>
                <Text style={styles.info}>⭐ {movie.vote_average}</Text>
                <Text style={styles.info}>⏱️ {runtime ? `${runtime} phút` : "--"}</Text>
              </View>

              <TouchableOpacity style={[styles.favBtn, { backgroundColor: isFav ? "#FF4081" : "#00E5FF" }]} onPress={toggleFavorite}>
                <Text style={styles.favBtnText}>{isFav ? "❤️ ĐÃ THÍCH" : "➕ THÊM YÊU THÍCH"}</Text>
              </TouchableOpacity>

              <Text style={styles.subTitle}>Nội dung</Text>
              <Text style={styles.overview}>{movie.overview || "Đang cập nhật nội dung..."}</Text>
              
              <Text style={styles.subTitle}>Diễn viên</Text>
              {loading ? <ActivityIndicator color="#00E5FF" /> : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.castList}>
                  {(cast || []).map((c: any) => (
                    <View key={c.id} style={styles.castCard}>
                      <Image source={{ uri: c.profile_path ? `${URLS.MOVIE_IMG}${c.profile_path}` : "https://via.placeholder.com/80x100" }} style={styles.castImg} />
                      <Text style={styles.castName} numberOfLines={2}>{c.name}</Text>
                      <Text style={styles.characterName} numberOfLines={1}>{c.character}</Text>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>
        </ScrollView>

        <View style={[styles.bottomNav, { backgroundColor: theme.navBg, borderColor: theme.border }]}>
          <TouchableOpacity style={styles.navItem} onPress={() => router.push({ pathname: "/movies", params: { tab: 'search' } })}>
            <Text style={styles.navIcon}>🎬</Text>
            <Text style={[styles.navText, { color: theme.text }]}>PHIM</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => router.push({ pathname: "/movies", params: { tab: 'fav' } })}>
            <Text style={styles.navIcon}>❤️</Text>
            <Text style={[styles.navText, { color: theme.text }]}>YÊU THÍCH</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => router.push(user ? "/profile" : "/")}>
            <Text style={styles.navIcon}>👤</Text>
            <Text style={[styles.navText, { color: theme.text }]}>{user ? "PROFILE" : "LOGIN"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", padding: 20},
  bg: { flex: 1 },
  backBtn: { marginTop: 40, marginBottom: 20 }, backText: { color: "#00E5FF", fontWeight: "bold" },
  scrollContent: { alignItems: "center" }, mainPoster: { width: 180, height: 270, borderRadius: 15, marginBottom: 20 },
  detailCard: { width: "100%" }, title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 15 },
  favBtn: { padding: 12, borderRadius: 10, alignItems: "center", marginBottom: 20 }, favBtnText: { fontWeight: "bold", color: "#000" },
  subTitle: { color: "#00E5FF", fontSize: 18, fontWeight: "bold", marginTop: 10 }, overview: { lineHeight: 22, marginTop: 5, color: "#EEE" },
  castList: { marginTop: 10 }, castCard: { width: 80, marginRight: 15, alignItems: "center" },
  castImg: { width: 80, height: 80, borderRadius: 50, marginBottom: 5 }, castName: { fontSize: 11, textAlign: "center", fontWeight: "500", color: "#FFF" },
  row: { flexDirection: "row", justifyContent: "space-around", marginBottom: 20 }, info: { color: "#00E5FF", fontWeight: "bold" },
  characterName: { color: '#888', fontSize: 10, textAlign: 'center' },
  bottomNav: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 12, position: 'absolute', bottom: 0, left: 0, right: 0, borderTopWidth: 1 },
  navItem: { alignItems: "center" }, navIcon: { fontSize: 20 }, navText: { fontSize: 10, fontWeight: "bold", marginTop: 4, marginBottom: 5 }
});