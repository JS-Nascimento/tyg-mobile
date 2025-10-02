import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';

export default function LoginScreen() {
	const router = useRouter();
	const { isLoading, signIn } = useAuth();
	const [email, setEmail] = useState('');
	const [senha, setSenha] = useState('');

	async function onSubmit() {
		try {
			await signIn(email.trim(), senha);
			router.replace('/(tabs)');
		} catch (e: any) {
			Alert.alert('Não foi possível entrar', e?.message ?? 'Verifique suas credenciais.');
		}
	}

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Entrar</Text>
			<TextInput
				style={styles.input}
				placeholder="Email"
				autoCapitalize="none"
				autoComplete="email"
				keyboardType="email-address"
				value={email}
				onChangeText={setEmail}
			/>
			<TextInput
				style={styles.input}
				placeholder="Senha"
				secureTextEntry
				value={senha}
				onChangeText={setSenha}
			/>
			{isLoading ? (
				<ActivityIndicator />
			) : (
				<Button title="Entrar" onPress={onSubmit} />
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, justifyContent: 'center', padding: 16 },
	title: { fontSize: 24, fontWeight: '600', marginBottom: 24, textAlign: 'center' },
	input: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 12 },
}); 