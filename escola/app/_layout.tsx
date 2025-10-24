import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Gestão de atividades" }} />
      <Stack.Screen name="turma" options={{ headerShown: false }} />
      <Stack.Screen name="atividade" options={{ headerShown: false }} />
    </Stack>
  );
  
}