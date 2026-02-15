import { useState, useEffect } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";

const initialChallenges = [
  "Encuentra algo rojo 🔴",
  "Encuentra algo circular ⚪",
  "Encuentra una planta 🌿",
  "Encuentra algo azul 🔵",
  "Encuentra algo brillante ✨",
];

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraRef, setCameraRef] = useState<any>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [scoreBoard, setScoreBoard] = useState<number[]>([]);
  const [availableChallenges, setAvailableChallenges] =
    useState(initialChallenges);
  const [currentChallenge, setCurrentChallenge] = useState(
    initialChallenges[Math.floor(Math.random() * initialChallenges.length)]
  );
  const [message, setMessage] = useState("");
  const [gameFinished, setGameFinished] = useState(false);

  useEffect(() => {
    loadScores();
  }, []);

  const loadScores = async () => {
    const saved = await AsyncStorage.getItem("scores");
    if (saved) setScoreBoard(JSON.parse(saved));
  };

  const saveScore = async (finalScore: number) => {
    const updated = [...scoreBoard, finalScore]
      .sort((a, b) => b - a)
      .slice(0, 5);

    setScoreBoard(updated);
    await AsyncStorage.setItem("scores", JSON.stringify(updated));
  };

  const takePhoto = async () => {
    if (cameraRef) {
      const result = await cameraRef.takePictureAsync();
      setPhoto(result.uri);
      setMessage("");
    }
  };

  const validatePhoto = (isValid: boolean) => {
    if (!isValid) {
      setMessage("❌ No coincide con el reto. Intenta otra vez.");
      setPhoto(null);
      return;
    }

    const newScore = score + 10;
    setScore(newScore);

    const remaining = availableChallenges.filter(
      (c) => c !== currentChallenge
    );

    if (remaining.length === 0) {
      setAvailableChallenges([]);
      saveScore(newScore);
      setGameFinished(true);
      return;
    }

    const randomIndex = Math.floor(Math.random() * remaining.length);
    setCurrentChallenge(remaining[randomIndex]);
    setAvailableChallenges(remaining);
    setPhoto(null);
  };

  const resetGame = () => {
    setScore(0);
    setPhoto(null);
    setMessage("");
    setGameFinished(false);
    setAvailableChallenges(initialChallenges);

    const randomIndex = Math.floor(Math.random() * initialChallenges.length);
    setCurrentChallenge(initialChallenges[randomIndex]);
  };

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Necesitamos permiso para la cámara</Text>
        <Button title="Dar permiso" onPress={requestPermission} />
      </View>
    );
  }

  if (gameFinished) {
    return (
      <ScrollView contentContainerStyle={styles.center}>
        <Text style={styles.title}>🏆 Juego Terminado</Text>
        <Text style={styles.finalScore}>Tu puntuación: {score}</Text>

        <Text style={styles.subtitle}>📊 Top 5 Puntajes</Text>
        {scoreBoard.map((s, index) => (
          <Text key={index} style={styles.boardItem}>
            {index + 1}. ⭐ {s}
          </Text>
        ))}

        <Button title="Jugar de Nuevo" onPress={resetGame} />
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {!photo ? (
        <>
          <CameraView style={{ flex: 1 }} ref={(ref) => setCameraRef(ref)} />

          <View style={styles.overlay}>
            <Text style={styles.challenge}>
              🎯 {currentChallenge}
            </Text>
            <Text style={styles.score}>⭐ Puntos: {score}</Text>
            <Button title="Capturar Evidencia" onPress={takePhoto} />
          </View>
        </>
      ) : (
        <View style={styles.center}>
          <Image source={{ uri: photo }} style={styles.image} />

          <Text style={styles.challengeDark}>
            ¿Cumple el reto?
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.successButton}
              onPress={() => validatePhoto(true)}
            >
              <Text style={styles.buttonText}>✅ Sí cumple</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.failButton}
              onPress={() => validatePhoto(false)}
            >
              <Text style={styles.buttonText}>❌ No cumple</Text>
            </TouchableOpacity>
          </View>

          {message ? (
            <Text style={styles.message}>{message}</Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 20,
  },
  challenge: {
    color: "white",
    fontSize: 18,
    marginBottom: 10,
  },
  challengeDark: {
    fontSize: 18,
    marginBottom: 15,
  },
  score: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  finalScore: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  image: {
    width: "100%",
    height: 400,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  successButton: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 8,
  },
  failButton: {
    backgroundColor: "red",
    padding: 15,
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  message: {
    marginTop: 10,
    color: "red",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    marginTop: 20,
    marginBottom: 10,
  },
  boardItem: {
    fontSize: 16,
    marginBottom: 5,
  },
});
