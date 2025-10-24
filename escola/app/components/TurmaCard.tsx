import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

type Turma = {
    id: number;
    nome_turma: string;
    descricao: string;
    atividades: any[];
};

type Props = {
    turma: Turma;
    onVerAtividades: (id: number, nome: string) => void;
    onExcluir: (id: number) => void;
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        padding: 15,
        margin: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    nome: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2196F3',
        marginBottom: 5,
    },
    descricao: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    info: {
        fontSize: 12,
        color: '#888',
        marginBottom: 10,
    },
    botoes: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    }
});

export default function TurmaCard({ turma, onVerAtividades, onExcluir }: Props) {
    return (
        <View style={styles.card}>
            <Text style={styles.nome}>{turma.nome_turma}</Text>
            <Text style={styles.descricao}>{turma.descricao || 'Sem descrição'}</Text>
            <Text style={styles.info}>Atividades: {turma.atividades?.length || 0}</Text>
            <View style={styles.botoes}>
                <Button 
                    title="Ver Atividades" 
                    onPress={() => onVerAtividades(turma.id, turma.nome_turma)}
                    color="#2196F3"
                />
                <Button 
                    title="Excluir" 
                    onPress={() => onExcluir(turma.id)}
                    color="#f44336"
                />
            </View>
        </View>
    );
}