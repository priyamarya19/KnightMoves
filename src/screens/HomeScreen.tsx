import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

type Props = { navigation: any };

export default function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>♞</Text>
      <Text style={styles.title}>KnightMoves</Text>
      <Text style={styles.subtitle}>Chess. No mercy.</Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("Game", { mode: "computer" })}
      >
        <Text style={styles.btnIcon}>🤖</Text>
        <Text style={styles.btnText}>vs Computer</Text>
        <Text style={styles.btnSub}>Play against AI</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => navigation.navigate("Game", { mode: "friend" })}
      >
        <Text style={styles.btnIcon}>👥</Text>
        <Text style={styles.btnText}>vs Friend</Text>
        <Text style={styles.btnSub}>Pass & play locally</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>💡 Move hints available for White</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logo: { fontSize: 72, marginBottom: 8 },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#888",
    marginBottom: 48,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  btn: {
    width: "100%",
    backgroundColor: "#16213e",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f0a500",
  },
  btnSecondary: {
    borderColor: "#4ecca3",
  },
  btnIcon: { fontSize: 32, marginBottom: 6 },
  btnText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 2,
  },
  btnSub: { fontSize: 13, color: "#888" },
  hint: {
    marginTop: 32,
    fontSize: 13,
    color: "#555",
    textAlign: "center",
  },
});
