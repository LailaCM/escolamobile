import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import Api from "./api";
import MessageModal from './components/MessageModal';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 30,
  },
  form: {
    width: '100%',
    gap: 15,
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 10,
  },
  registerText: {
    marginTop: 20,
    color: '#2196F3',
    textAlign: 'center',
  },
});


export default function Index() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    AsyncStorage.getItem('professor')
      .then((professor) => {
        if (professor) {
          router.replace('/turma');
        }
      })
      .catch(err => console.error('Erro ao verificar login', err));
  }, []);

  function login() {
    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    };

    fetch(Api.getEndpoint('login'), options)
      .then(res => res.json())
      .then(data => {
        if (data.professor) {
          AsyncStorage.setItem('professor', JSON.stringify(data.professor))
            .then(() => router.replace('/turma'))
            .catch(err => console.error(err));
        } else {
          setModalMessage(data.error || 'Erro no login');
          setModalVisible(true);
        }
      })
      .catch(err => {
        setModalMessage('Erro ao conectar com o servidor');
        setModalVisible(true);
      });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gestão de Turmas</Text>
      <View style={styles.form}>
        <TextInput
          placeholder="E-mail"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Senha"
          style={styles.input}
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />
        <Button
          title="Entrar"
          onPress={login}
          color="#2196F3"
          disabled={!email || !senha}
        />
      </View>
      <MessageModal
        visible={modalVisible}
        message={modalMessage}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}