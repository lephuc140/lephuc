import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert, Dimensions, ImageBackground, KeyboardAvoidingView, Platform,
  SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import { getTheme } from "../constants/theme"; // Import Theme chung

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isDark, setIsDark] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const syncTheme = async () => {
        const savedTheme = await AsyncStorage.getItem('app_theme');
        setIsDark(savedTheme === 'light' ? false : true);
      };
      syncTheme();
    }, [])
  );

  useEffect(() => {
    const checkLogged = async () => {
      const user = await AsyncStorage.getItem('currentUser');
      if (user) router.replace("/profile");
    };
    checkLogged();
  }, []);

  // Lấy màu từ file cấu hình chung
  const theme = getTheme(isDark);

  const handleAuth = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Thông báo", "Vui lòng không để trống thông tin.");
      return;
    }
    try {
      const usersData = await AsyncStorage.getItem('users');
      const users = usersData ? JSON.parse(usersData) : [];

      if (isLoginMode) {
        const user = users.find((u: any) => u.username === username && u.password === password);
        if (user) {
          await AsyncStorage.setItem('currentUser', JSON.stringify(user));
          router.replace("/movies");
        } else {
          Alert.alert("Thất bại", "Tài khoản hoặc mật khẩu không đúng.");
        }
      } else {
        if (users.some((u: any) => u.username === username)) {
          Alert.alert("Lỗi", "Tài khoản đã tồn tại.");
          return;
        }
        const newUser = { username, password, fullName: fullName || username };
        users.push(newUser);
        await AsyncStorage.setItem('users', JSON.stringify(users));
        Alert.alert("Thành công", "Đã tạo tài khoản mới!");
        setIsLoginMode(true);
      }
    } catch (e) {
      Alert.alert("Lỗi", "Đã có lỗi xảy ra.");
    }
  };

  return (
    <ImageBackground source={require("../img/5239837_image.jpg")} style={styles.bg}>
      <View style={[styles.mainOverlay, { backgroundColor: theme.overlay }]}>
        <SafeAreaView style={styles.container}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
            <View style={[styles.glassCard, { backgroundColor: theme.glass }]}>
              <Text style={[styles.brandName, { color: theme.text }]}>
                {isLoginMode ? "ĐĂNG NHẬP" : "ĐĂNG KÝ"}
              </Text>

              <View style={styles.tabSelector}>
                <TouchableOpacity style={[styles.tabBtn, isLoginMode && styles.activeTab]} onPress={() => setIsLoginMode(true)}>
                  <Text style={[styles.tabText, isLoginMode ? styles.activeTabText : {color: theme.subText}]}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tabBtn, !isLoginMode && styles.activeTab]} onPress={() => setIsLoginMode(false)}>
                  <Text style={[styles.tabText, !isLoginMode ? styles.activeTabText : {color: theme.subText}]}>Register</Text>
                </TouchableOpacity>
              </View>

              {!isLoginMode && (
                <View style={styles.inputBox}>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
                    placeholder="Họ và tên" placeholderTextColor={theme.subText}
                    value={fullName} onChangeText={setFullName}
                  />
                </View>
              )}

              <View style={styles.inputBox}>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
                  placeholder="SDT or Email" placeholderTextColor={theme.subText}
                  value={username} onChangeText={setUsername} autoCapitalize="none"
                />
              </View>

              <View style={styles.inputBox}>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
                  placeholder="Mật khẩu" placeholderTextColor={theme.subText}
                  secureTextEntry value={password} onChangeText={setPassword}
                />
              </View>

              <TouchableOpacity style={styles.actionBtn} onPress={handleAuth}>
                <Text style={styles.actionBtnText}>{isLoginMode ? "TIẾP TỤC" : "TẠO TÀI KHOẢN"}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.guestBtn} onPress={() => router.push("/movies")}>
                <Text style={[styles.guestText, { color: theme.subText }]}>Xem phim với tư cách khách</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, width: '100%', height: '100%' }, mainOverlay: { flex: 1 }, container: { flex: 1 },
  keyboardView: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  glassCard: { width: width * 0.9, padding: 25, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(150,150,150,0.2)', shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
  brandName: { fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 25, letterSpacing: 2 },
  tabSelector: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 15, padding: 5, marginBottom: 25 },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  activeTab: { backgroundColor: '#00E5FF' }, tabText: { fontWeight: 'bold' }, activeTabText: { color: '#000' },
  inputBox: { marginBottom: 15 }, input: { height: 55, borderRadius: 15, paddingHorizontal: 20, fontSize: 16, borderWidth: 1 },
  actionBtn: { backgroundColor: '#00E5FF', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  actionBtnText: { color: '#000', fontWeight: '800', fontSize: 16 },
  guestBtn: { marginTop: 20, alignItems: 'center' }, guestText: { fontSize: 14, fontWeight: '500', textDecorationLine: 'underline' }
});