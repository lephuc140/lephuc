import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { ImageBackground, SafeAreaView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { getTheme } from "../constants/theme"; // Import Theme chung

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isDark, setIsDark] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const userData = await AsyncStorage.getItem('currentUser');
        if (!userData) router.replace("/");
        else setUser(JSON.parse(userData));

        const savedTheme = await AsyncStorage.getItem('app_theme');
        setIsDark(savedTheme === 'light' ? false : true);
      };
      loadData();
    }, [])
  );

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    await AsyncStorage.setItem('app_theme', newTheme ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('currentUser');
    router.replace("/");
  };

  if (!user) return null;

  const theme = getTheme(isDark); // Lấy bảng màu từ Theme chung

  return (
    <ImageBackground source={require("../img/5239837_image.jpg")} style={styles.bg}>
      <SafeAreaView style={styles.container}>
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <Text style={[styles.pageTitle, { color: theme.text }]}>TRANG CÁ NHÂN</Text>
          
          <View style={[styles.profileContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarLetter}>{user.username.charAt(0).toUpperCase()}</Text>
            </View>

            <Text style={[styles.displayName, { color: theme.text }]}>{user.fullName}</Text>
            <Text style={styles.userRole}>Thành viên Kim cương</Text>
            
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: theme.text }]}>12</Text>
                <Text style={styles.statLabel}>Phim đã xem</Text>
              </View>
              <View style={[styles.statBox, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: theme.border }]}>
                <Text style={[styles.statNum, { color: theme.text }]}>28</Text>
                <Text style={styles.statLabel}>Yêu thích</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: theme.text }]}>5</Text>
                <Text style={styles.statLabel}>Đánh giá</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.settingRow}>
               <Text style={[styles.settingLabel, { color: theme.text }]}>Chế độ tối (Dark Mode)</Text>
               <Switch 
                value={isDark} 
                onValueChange={toggleTheme}
                trackColor={{ false: "#767577", true: "#00E5FF" }}
                thumbColor={isDark ? "#FFF" : "#f4f3f4"}
               />
            </View>

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutBtnText}>ĐĂNG XUẤT</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.bottomNav, { backgroundColor: theme.navBg, borderTopWidth: 1, borderColor: theme.border }]}>
          <TouchableOpacity style={styles.navItem} onPress={() => router.push("/movies")}>
            <Text style={styles.navIcon}>🎬</Text>
            <Text style={[styles.navText, { color: theme.text }]}>PHIM</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => router.push({pathname: "/movies", params: {tab: 'fav'}})}>
            <Text style={styles.navIcon}>❤️</Text>
            <Text style={[styles.navText, { color: theme.text }]}>YÊU THÍCH</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Text style={[styles.navIcon, {color: '#00E5FF'}]}>👤</Text>
            <Text style={[styles.navText, {color: '#00E5FF'}]}>PROFILE</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 }, container: { flex: 1 },
  overlay: { flex: 1, padding: 25, alignItems: 'center' },
  pageTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 30, letterSpacing: 2 },
  profileContainer: { width: '100%', borderRadius: 40, padding: 30, alignItems: 'center', marginTop: 40, borderWidth: 1 },
  avatarCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#00E5FF', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  avatarLetter: { fontSize: 45, fontWeight: '900', color: '#000' },
  displayName: { fontSize: 22, fontWeight: 'bold' },
  userRole: { color: '#00E5FF', fontSize: 14, marginTop: 5, opacity: 0.8 },
  statsRow: { flexDirection: 'row', marginTop: 30, marginBottom: 10 },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 11, marginTop: 5 },
  divider: { width: '100%', height: 1, marginVertical: 20 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 30 },
  settingLabel: { fontSize: 16, fontWeight: '600' },
  logoutBtn: { width: '100%', padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#FF4081', alignItems: 'center' },
  logoutBtnText: { color: '#FF4081', fontWeight: 'bold' },
  bottomNav: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 12, position: 'absolute', bottom: 0, left: 0, right: 0 },
  navItem: { alignItems: "center" }, navIcon: { fontSize: 20 }, navText: { fontSize: 10, marginTop: 4, fontWeight: 'bold', marginBottom: 5 }
});