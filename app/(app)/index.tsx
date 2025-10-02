import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
	const { signOut, user } = useAuth();
	const router = useRouter();

	async function onSignOut() {
		await signOut();
		router.replace('/(auth)/login');
	}

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Olá, {user?.nome ?? 'usuário'}!</Text>
			<Button title="Sair" onPress={onSignOut} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
	title: { fontSize: 20, marginBottom: 16 },
}); 