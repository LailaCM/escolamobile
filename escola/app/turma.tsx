import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Api from "./api";
import ConfirmModal from './components/ConfirmModal';

export default function Turma() {
    interface Turma {
        id: number;
        nome_turma: string;
        descricao: string;
    }

    const [professor, setProfessor] = useState<any>(null);
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [loadingTurmas, setLoadingTurmas] = useState<boolean>(true);

    const [novaTurmaNome, setNovaTurmaNome] = useState("");
    const [novaTurmaDescricao, setNovaTurmaDescricao] = useState("");
    const [criandoTurma, setCriandoTurma] = useState(false);

    const [turmaParaExcluir, setTurmaParaExcluir] = useState<Turma|null>(null);
    const [excluindo, setExcluindo] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem('professor')
            .then((prof) => {
                if (prof) {
                    const profObj = JSON.parse(prof);
                    setProfessor(profObj);
                    fetchTurmas(profObj.id);
                } else {
                    router.replace('/');
                }
            })
            .catch(() => router.replace('/'));
    }, []);

    function fetchTurmas(professorId: number) {
        setLoadingTurmas(true);
        fetch(Api.getEndpoint(`turmas?professorId=${professorId}`))
            .then(res => res.json())
            .then(data => {
                console.log('Resposta da API /turmas:', data);
                if (Array.isArray(data.turmas) && data.turmas.length > 0) {
                    setTurmas(data.turmas);
                } else if (Array.isArray(data.turmas) && data.turmas.length === 0) {
                    setTurmas([]);
                } else if (Array.isArray(data)) {
                    setTurmas(data);
                } else {
                    setTurmas([]);
                }
            })
            .catch((err) => {
                console.error('Erro ao buscar turmas:', err);
                setTurmas([]);
            })
            .finally(() => setLoadingTurmas(false));
    }

    function handleSelectTurma(turma: Turma) {
        router.push({ pathname: '/atividade', params: { turmaId: turma.id, turmaNome: turma.nome_turma } });
    }

    function criarTurma() {
        if (!novaTurmaNome.trim() || !novaTurmaDescricao.trim()) {
            Alert.alert("Preencha todos os campos da turma.");
            return;
        }
        const profId = professor?.id;
        if (!profId) {
            Alert.alert("Erro interno: professor não identificado.");
            return;
        }
        setCriandoTurma(true);
        fetch(Api.getEndpoint("turmas"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome_turma: novaTurmaNome,
                descricao: novaTurmaDescricao,
                professorId: profId
            })
        })
            .then(res => res.json())
            .then(data => {
                if (data.turma) {
                    setNovaTurmaNome("");
                    setNovaTurmaDescricao("");
                    fetchTurmas(profId);
                } else {
                    Alert.alert("Erro ao criar turma", data.error || "Tente novamente.");
                }
            })
            .catch(() => Alert.alert("Erro ao criar turma"))
            .finally(() => setCriandoTurma(false));
    }

    function excluirTurma(turma: Turma) {
        setTurmaParaExcluir(turma);
    }

    function confirmarExclusaoTurma() {
        if (!turmaParaExcluir) return;
        setExcluindo(true);
        fetch(Api.getEndpoint(`turmas/${turmaParaExcluir.id}`), {
            method: 'DELETE',
        })
            .then(res => res.json())
            .then(data => {
                setTurmaParaExcluir(null);
                if (data.sucesso || data.success || data.message) {
                    fetchTurmas(professor.id);
                } else {
                    Alert.alert('Erro ao excluir turma', data.error || data.message || 'Tente novamente.');
                }
            })
            .catch(() => Alert.alert('Erro ao excluir turma'))
            .finally(() => setExcluindo(false));
    }

    function sair() {
        AsyncStorage.removeItem('professor')
            .then(() => router.replace('/'))
            .catch(err => console.error('Erro ao fazer logout', err));
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Minhas Turmas</Text>

            <View style={{ width: 300, marginBottom: 20 }}>
                <Text style={styles.listTitle}>Criar nova turma</Text>
                <TextInput
                    placeholder="Nome da turma"
                    value={novaTurmaNome}
                    onChangeText={setNovaTurmaNome}
                    style={{ backgroundColor: '#fff', borderColor: '#ddd', borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 8 }}
                />
                <TextInput
                    placeholder="Descrição"
                    value={novaTurmaDescricao}
                    onChangeText={setNovaTurmaDescricao}
                    style={{ backgroundColor: '#fff', borderColor: '#ddd', borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 8 }}
                />
                <Button
                    title={criandoTurma ? "Criando..." : "Criar Turma"}
                    onPress={criarTurma}
                    color="#2196F3"
                    disabled={criandoTurma || !novaTurmaNome.trim() || !novaTurmaDescricao.trim()}
                />
            </View>

            {loadingTurmas ? (
                <ActivityIndicator style={styles.loading} size="large" color="#2196F3" />
            ) : (
                <>
                    {turmas.length === 0 ? (
                        <Text style={styles.emptyText}>Nenhuma turma encontrada.</Text>
                    ) : (
                        <FlatList
                            data={turmas}
                            keyExtractor={item => String(item.id)}
                            renderItem={({ item }) => (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <TouchableOpacity
                                        style={[styles.turmaItem, { flex: 1 }]}
                                        onPress={() => handleSelectTurma(item)}
                                    >
                                        <Text style={{ fontWeight: 'bold', color: '#2196F3' }}>{item.nome_turma}</Text>
                                        <Text style={{ color: '#555' }}>{item.descricao}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.excluirButton}
                                        onPress={() => excluirTurma(item)}
                                        disabled={excluindo}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={styles.excluirButtonText}>🗑 Excluir</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        />
                    )}
                </>
            )}

            <View style={styles.sairButton}>
                <Button title="Sair" onPress={sair} color="#2196F3" />
            </View>
            <ConfirmModal
                visible={!!turmaParaExcluir}
                message={turmaParaExcluir ? `Deseja excluir a turma "${turmaParaExcluir.nome_turma}"?` : ''}
                onConfirm={confirmarExclusaoTurma}
                onCancel={() => setTurmaParaExcluir(null)}
                confirmText="Excluir"
                cancelText="Cancelar"
            />
        </View>
    );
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
    turmaItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#ddd',
        width: 300,
    },
    turmaItemSelected: {
        borderColor: '#2196F3',
        backgroundColor: '#e3f2fd',
    },
    atividadeItem: {
        backgroundColor: '#fafafa',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#eee',
        width: 280,
        marginLeft: 10,
    },
    sairButton: {
        marginTop: 20,
    },
    loading: {
        marginTop: 20,
    },
    emptyText: {
        color: '#888',
        fontStyle: 'italic',
        marginTop: 10,
    },
    excluirButton: {
        backgroundColor: '#f44336',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginLeft: 8,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 2,
        elevation: 2,
    },
    excluirButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
        letterSpacing: 0.5,
    },
});