export const THEME_STORAGE_KEY = "theme";

// 첫 페인트 전에 실행해 깜빡임 없이 저장된 선택(없으면 시스템 설정)을 적용한다.
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}`;
