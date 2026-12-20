import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../providers/AuthProvider';

const website = 'https://vehicle-service-logs.cymbtiote.chatgpt.site';

export default function AccountTab() {
  const { user, deleteAccount, signOut } = useAuth();
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const remove = () => Alert.alert('Permanently delete your account?', 'Your account, vehicles, service and fuel logs, and synced trip records will be deleted. This cannot be undone. You must have signed in within the last 10 minutes.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete permanently', style: 'destructive', onPress: async () => {
      setBusy(true);
      try { await deleteAccount(); } catch (error) {
        Alert.alert('Could not delete account', error instanceof Error ? error.message : 'Please try again.');
      } finally { setBusy(false); }
    } },
  ]);
  return <SafeAreaView style={styles.screen} edges={['top']}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.title}>Account</Text>
    <Text style={styles.email}>{user?.email}</Text>
    <View style={styles.card}>
      <Text style={styles.heading}>Privacy & support</Text>
      <Pressable accessibilityRole="link" style={styles.linkButton} onPress={() => Linking.openURL(`${website}/privacy/`)}><Text style={styles.link}>Privacy policy</Text></Pressable>
      <Pressable accessibilityRole="link" style={styles.linkButton} onPress={() => Linking.openURL(`${website}/support/`)}><Text style={styles.link}>Contact support</Text></Pressable>
      <Pressable accessibilityRole="link" style={styles.linkButton} onPress={() => Linking.openURL(`${website}/delete-account/`)}><Text style={styles.link}>Request data deletion on the web</Text></Pressable>
    </View>
    <View style={styles.card}>
      <Text style={styles.heading}>Delete account</Text>
      <Text style={styles.copy}>Permanently remove your account and its cloud garage records, including vehicles, maintenance, fuel and synced rides. After success, local garage and trip data are cleared and automatic tracking stops.</Text>
      <Text style={styles.copy}>Type DELETE to continue. If you have been signed in for longer than 10 minutes, sign out and sign in again first.</Text>
      <TextInput accessibilityLabel="Type DELETE to confirm account deletion" style={styles.input} value={confirmation} onChangeText={setConfirmation} autoCapitalize="characters" autoCorrect={false} editable={!busy} placeholder="DELETE" placeholderTextColor="#8D9AAF" />
      <Pressable accessibilityRole="button" disabled={confirmation !== 'DELETE' || busy} onPress={remove} style={[styles.deleteButton, (confirmation !== 'DELETE' || busy) && styles.disabled]}>{busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.deleteText}>Delete my account</Text>}</Pressable>
    </View>
    <Pressable accessibilityRole="button" disabled={busy} style={styles.linkButton} onPress={() => signOut().catch(() => Alert.alert('Could not sign out', 'Please try again.'))}><Text style={styles.link}>Sign out</Text></Pressable>
  </ScrollView></SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#070C18' }, content: { padding: 22, gap: 18, paddingBottom: 40 },
  title: { fontSize: 28, color: '#F8FAFC', fontWeight: '800' }, email: { fontSize: 16, color: '#8D9AAF' },
  card: { backgroundColor: '#111827', borderColor: '#263249', borderWidth: 1, borderRadius: 18, padding: 18, gap: 12 },
  heading: { color: '#F8FAFC', fontSize: 20, fontWeight: '700' }, copy: { color: '#B8C5D7', fontSize: 16, lineHeight: 24 },
  linkButton: { minHeight: 44, justifyContent: 'center', paddingVertical: 8 }, link: { fontSize: 16, color: '#52D6FF' },
  input: { minHeight: 48, borderColor: '#42516B', borderWidth: 1, borderRadius: 10, padding: 12, color: '#F8FAFC', fontSize: 16 },
  deleteButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#A92C43' },
  deleteText: { color: '#fff', fontSize: 16, fontWeight: '700' }, disabled: { opacity: .4 },
});
