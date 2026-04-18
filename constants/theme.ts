export const API_KEYS = {
  WEATHER: "25ad401c6295843272fdacdf1603373b",
  MOVIE: "a481ee5f9ae9a16d313721a2f63a9e69",
};

export const URLS = {
  WEATHER: "https://api.openweathermap.org/data/2.5/weather",
  COUNTRY: "https://restcountries.com/v3.1",
  MOVIE: "https://api.themoviedb.org/3",
  MOVIE_IMG: "https://image.tmdb.org/t/p/w500",
};

export const COLORS = {
  PRIMARY: "#00E5FF",
  ACCENT: "#FFAB40",
  WHITE: "#FFFFFF",
  BLACK: "#000000",
};

// Hàm quản lý Theme tập trung
export const getTheme = (isDark: boolean) => ({
  overlay: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.2)',
  glass: isDark ? 'rgba(20,20,20,0.85)' : 'rgba(255,255,255,0.95)',
  card: isDark ? 'rgba(30,30,30,0.9)' : 'rgba(240,240,240,0.95)',
  text: isDark ? '#FFF' : '#000',
  subText: isDark ? '#AAA' : '#000', // Chỉnh #555 để hết mờ ở chế độ Sáng
  inputBg: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.05)',
  inputBorder: isDark ? 'rgba(0,229,255,0.3)' : 'rgba(0,0,0,0.2)',
  navBg: isDark ? '#000' : '#FFF',
  border: isDark ? '#333' : '#DDD'
});