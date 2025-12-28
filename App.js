import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from "react-native";
import { auth, db } from "./firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import {
  collection, addDoc, getDocs, query, where
} from "firebase/firestore";

export default function App() {
  //  🔧  Gestion des écrans
  const [screen, setScreen] = useState("login"); // "login" | "register" | "tasks"
  //  🔑  Auth
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  //  📂  Firestore
  const [taches, setTaches] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [nouvelleTache, setNouvelleTache] = useState("");

  //  🔑  Créer un compte
  const register = async () => {
    setErrorMsg("");
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      console.log(" ✅  Utilisateur créé !");
      setScreen("tasks"); 
    } catch (error) {
      console.error(" ❌  Erreur création:", error);
      if (error.code === "auth/email-already-in-use") {
        setErrorMsg("Cet email est déjà utilisé. Connectez-vous à la place.");
      } else if (error.code === "auth/weak-password") {
        setErrorMsg("Le mot de passe doit contenir au moins 6 caractères.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Email invalide.");
      } else {
        setErrorMsg("Erreur lors de l'inscription: " + error.message);
      }
    }
  };

  //  🔑  Se connecter
  const login = async () => {
    setErrorMsg("");
    if (!email || !password) {
      setErrorMsg("Veuillez remplir tous les champs.");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      console.log(" ✅  Connecté !");
      setScreen("tasks"); 
    } catch (error) {
      console.error(" ❌  Erreur login:", error);
      if (error.code === "auth/user-not-found") {
        setErrorMsg("Aucun compte trouvé avec cet email.");
      } else if (error.code === "auth/wrong-password") {
        setErrorMsg("Mot de passe incorrect.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMsg("Email invalide.");
      } else if (error.code === "auth/invalid-credential") {
        setErrorMsg("Email ou mot de passe incorrect.");
      } else {
        setErrorMsg("Erreur lors de la connexion: " + error.message);
      }
    }
  };

  //  🚪  Déconnexion
  const logout = async () => {
    try {
      await signOut(auth);
      setScreen("login");
      setEmail("");
      setPassword("");
      setTaches([]);
      setNouvelleTache("");
      setErrorMsg("");
    } catch (error) {
      console.error(" ❌  Erreur déconnexion:", error);
    }
  };

  //  ➕  Ajouter une tâche
  const ajouterTache = async () => {
    if (!nouvelleTache.trim()) {
      alert("Veuillez entrer un titre pour la tâche");
      return;
    }
    try {
      await addDoc(collection(db, "taches"), {
        titre: nouvelleTache,
        fait: false,
        userId: auth.currentUser?.uid,
        createdAt: new Date().toISOString(),
      });
      console.log(" ✅  Tâche ajoutée !");
      setNouvelleTache("");
      lireTaches();
    } catch (error) {
      console.error(" ❌  Erreur ajout:", error);
      alert("Erreur lors de l'ajout de la tâche");
    }
  };

  //  📖  Lire les tâches
  const lireTaches = async () => {
    try {
      if (!auth.currentUser) {
        console.log("Aucun utilisateur connecté");
        return;
      }
      
      // Filtrer les tâches par userId
      const q = query(
        collection(db, "taches"), 
        where("userId", "==", auth.currentUser.uid)
      );
      
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTaches(data);
      console.log(`✅ ${data.length} tâche(s) chargée(s)`);
    } catch (error) {
      console.error("❌ Erreur lecture:", error);
    }
  };

  useEffect(() => {
    if (screen === "tasks") {
      lireTaches();
    }
  }, [screen]);

  //  🎨  Rendu des écrans
  if (screen === "login") {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View style={styles.formContainer}>
            <Text style={styles.title}>🔑 Connexion</Text>
            
            {errorMsg ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <TextInput
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
            
            <TextInput
              placeholder="Mot de passe (min. 6 caractères)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />

            <TouchableOpacity style={styles.primaryButton} onPress={login}>
              <Text style={styles.primaryButtonText}>Se connecter</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryButton} 
              onPress={() => { 
                setErrorMsg(""); 
                setEmail("");
                setPassword("");
                setScreen("register"); 
              }}
            >
              <Text style={styles.secondaryButtonText}>Créer un compte</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  if (screen === "register") {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View style={styles.formContainer}>
            <Text style={styles.title}>📝 Inscription</Text>
            
            {errorMsg ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <TextInput
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
            
            <TextInput
              placeholder="Mot de passe (min. 6 caractères)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />

            <TouchableOpacity style={styles.primaryButton} onPress={register}>
              <Text style={styles.primaryButtonText}>Créer mon compte</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryButton} 
              onPress={() => { 
                setErrorMsg(""); 
                setEmail("");
                setPassword("");
                setScreen("login"); 
              }}
            >
              <Text style={styles.secondaryButtonText}>Retour à la connexion</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  if (screen === "tasks") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.tasksContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>📂 Mes Tâches</Text>
            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
              <Text style={styles.logoutButtonText}>Déconnexion</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.addTaskContainer}>
            <TextInput
              placeholder="Entrez une nouvelle tâche..."
              value={nouvelleTache}
              onChangeText={setNouvelleTache}
              style={styles.taskInput}
              onSubmitEditing={ajouterTache}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addButton} onPress={ajouterTache}>
              <Text style={styles.addButtonText}>➕ Ajouter</Text>
            </TouchableOpacity>
          </View>

          {taches.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucune tâche pour le moment</Text>
              <Text style={styles.emptySubtext}>Entrez un titre ci-dessus et appuyez sur Ajouter</Text>
            </View>
          ) : (
            <FlatList
              data={taches}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.taskItem}>
                  <Text style={styles.taskText}>
                    {item.fait ? "✅" : "⭕"} {item.titre}
                  </Text>
                </View>
              )}
              contentContainerStyle={styles.listContent}
            />
          )}
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  keyboardView: {
    flex: 1,
  },
  formContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  tasksContainer: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  primaryButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  secondaryButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  addButton: {
    backgroundColor: "#34C759",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 10,
    minWidth: 100,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  addTaskContainer: {
    flexDirection: "row",
    marginBottom: 20,
    alignItems: "center",
  },
  taskInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  errorContainer: {
    backgroundColor: "#FFE5E5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: "#FF3B30",
  },
  errorText: {
    color: "#D32F2F",
    fontSize: 14,
  },
  taskItem: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  taskText: {
    fontSize: 16,
    color: "#333",
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});