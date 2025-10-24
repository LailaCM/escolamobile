import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import Api from "./api";

interface Atividade {
    id: number;
    titulo: string;
    descricao: string;
    data_entrega: string;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2196F3',
        marginBottom: 20,
        textAlign: 'center',
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 10,
        marginBottom: 5,
        color: '#333',
    },
    atividadeItem: {
        backgroundColor: '#fafafa',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#eee',
        width: 320,
    },
    form: {
        width: 320,
        marginBottom: 16,
    },
    input: {
        backgroundColor: '#fff',
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
    },
    loading: {
        marginTop: 20,
    },
    emptyText: {
        color: '#888',
        fontStyle: 'italic',
        marginTop: 10,
    },
    backButton: {
        marginTop: 20,
    }
});

export default function Atividade() {
    const { turmaId, turmaNome } = useLocalSearchParams<{ turmaId: string, turmaNome: string }>();
    const [atividades, setAtividades] = useState<Atividade[]>([]);
    const [loading, setLoading] = useState(true);
    const [titulo, setTitulo] = useState("");
    const [descricao, setDescricao] = useState("");
    const [data, setData] = useState("");
    const [criando, setCriando] = useState(false);

    useEffect(() => {
        if (turmaId) fetchAtividades(Number(turmaId));
    }, [turmaId]);

    function fetchAtividades(turmaId: number) {
        setLoading(true);
        fetch(Api.getEndpoint(`atividades?turmaId=${turmaId}`))
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data.atividades)) {
                    setAtividades(data.atividades);
                } else if (Array.isArray(data)) {
                    setAtividades(data);
                } else {
                    setAtividades([]);
                }
            })
            .catch(() => setAtividades([]))
            .finally(() => setLoading(false));
    }

    function criarAtividade() {
        if (!titulo.trim() || !descricao.trim() || !data.trim()) {
            Alert.alert("Preencha todos os campos da atividade.");
            return;
        }
        setCriando(true);
        // Garante formato ISO
        let dataISO = data;
        if (!data.includes('T')) {
            dataISO = new Date(data).toISOString();
        }
        const payload = {
            titulo: String(titulo),
            descricao: String(descricao),
            data_entrega: String(dataISO),
            turmaId: Number(turmaId)
        };
        console.log('Payload enviado para criar atividade:', payload);
        fetch(Api.getEndpoint("atividades"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
            .then(async res => {
                let data;
                try { data = await res.json(); } catch { data = {}; }
                if (data.atividade) {
                    setTitulo("");
                    setDescricao("");
                    setData("");
                    fetchAtividades(Number(turmaId));
                } else {
                    Alert.alert("Erro ao criar atividade", data.error || JSON.stringify(data) || "Tente novamente.");
                }
            })
            .catch((err) => Alert.alert("Erro ao criar atividade", err?.message || String(err)))
            .finally(() => setCriando(false));
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Atividades da turma: {turmaNome}</Text>

            <View style={styles.form}>
                <TextInput
                    placeholder="Título da atividade"
                    value={titulo}
                    onChangeText={setTitulo}
                    style={styles.input}
                />
                <TextInput
                    placeholder="Descrição"
                    value={descricao}
                    onChangeText={setDescricao}
                    style={styles.input}
                />
                <TextInput
                    placeholder="Data (ex: 2025-10-24)"
                    value={data}
                    onChangeText={setData}
                    style={styles.input}
                />
                <Button
                    title={criando ? "Criando..." : "Criar Atividade"}
                    onPress={criarAtividade}
                    color="#2196F3"
                    disabled={criando || !titulo.trim() || !descricao.trim() || !data.trim()}
                />
            </View>

            {loading ? (
                <ActivityIndicator style={styles.loading} size="large" color="#2196F3" />
            ) : (
                <>
                    {atividades.length === 0 ? (
                        <Text style={styles.emptyText}>Nenhuma atividade encontrada.</Text>
                    ) : (
                        <FlatList
                            data={atividades}
                            keyExtractor={item => String(item.id)}
                            renderItem={({ item }) => (
                                <View style={styles.atividadeItem}>
                                    <Text style={{ fontWeight: 'bold' }}>{item.titulo}</Text>
                                    <Text style={{ color: '#555' }}>{item.descricao}</Text>
                                    <Text style={{ color: '#888', fontSize: 12 }}>Data: {item.data_entrega}</Text>
                                </View>
                            )}
                        />
                    )}
                </>
            )}

            <View style={styles.backButton}>
                <Button title="Voltar" onPress={() => router.replace('/turma')} color="#888" />
            </View>
        </View>
    );
}