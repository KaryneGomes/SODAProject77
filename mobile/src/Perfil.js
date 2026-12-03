import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import FeedbackPressable from './FeedbackPressable';

const profileLabel = (profile) => profile[0].toUpperCase() + profile.slice(1);
const emailIFPEValido = (email, perfil) => {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return false;
  const domain = normalized.split('@')[1];
  if (perfil === 'aluno') return domain === 'discente.ifpe.edu.br';
  return domain === 'ifpe.edu.br' || (domain.endsWith('.ifpe.edu.br') && domain !== 'discente.ifpe.edu.br');
};

const fieldsByProfile = {
  aluno: [
    ['matricula', 'Matrícula acadêmica'],
    ['curso', 'Curso'],
    ['periodo', 'Período / semestre'],
  ],
  professor: [
    ['matricula', 'Matrícula'],
    ['disciplina', 'Disciplina'],
  ],
  servidor: [
    ['siape', 'SIAPE'],
    ['cargo', 'Cargo / função'],
  ],
  coordenador: [
    ['matricula', 'Matrícula'],
    ['curso', 'Curso coordenado'],
  ],
};

export default function Perfil({ user, request, onSaved, onPhotoSaved }) {
  const [draft, setDraft] = useState(user || {});
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
<<<<<<< HEAD
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
  const [senhaStatus, setSenhaStatus] = useState('');
  const [senhaLoading, setSenhaLoading] = useState(false);
=======
>>>>>>> 69501362b81f90787f0569269d692c69ed205fd3
  const profileFields = fieldsByProfile[user?.tipoUsuario] || fieldsByProfile.aluno;

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile() {
    const fotoMudou = (draft.fotoPerfil || null) !== (user?.fotoPerfil || null);
    if (draft.email && draft.email.trim().toLowerCase() !== (user?.email || '').toLowerCase() && !emailIFPEValido(draft.email, user?.tipoUsuario)) {
      setStatus(user?.tipoUsuario === 'aluno'
        ? 'Use seu e-mail institucional @discente.ifpe.edu.br.'
        : 'Use seu e-mail @ifpe.edu.br ou o domínio oficial do seu campus.');
      return;
    }
    const camposNumericos = user?.tipoUsuario === 'servidor'
      ? [['matricula', 'Matrícula'], ['siape', 'SIAPE']]
      : [['matricula', 'Matrícula']];
    for (const [field, label] of camposNumericos) {
      if (draft[field] && String(draft[field]).trim() !== String(user?.[field] || '').trim() && !/^\d{7}$/.test(String(draft[field]).trim())) {
        setStatus(`${label} deve ter exatamente 7 números.`);
        return;
      }
    }
    setLoading(true);
    setStatus('');
    try {
      await request(`/usuarios/${user.idUsuario}`, {
        method: 'PUT',
        body: JSON.stringify({
          nome: draft.nome,
          email: draft.email,
          fotoPerfil: draft.fotoPerfil || null,
          matricula: draft.matricula,
          curso: draft.curso,
          periodo: draft.periodo,
          disciplina: draft.disciplina,
          siape: draft.siape,
          cargo: draft.cargo,
        }),
      });
      onSaved(draft);
      setStatus('Perfil atualizado com sucesso.');
      if (fotoMudou) {
        onPhotoSaved?.(draft.fotoPerfil ? 'Foto de perfil atualizada.' : 'Foto de perfil removida.');
      }
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

<<<<<<< HEAD
  async function changePassword() {
    if (!senhaAtual || !novaSenha || !confirmarNovaSenha) {
      setSenhaStatus('Preencha todos os campos de senha.');
      return;
    }
    if (novaSenha.length < 8) {
      setSenhaStatus('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }
    if (novaSenha !== confirmarNovaSenha) {
      setSenhaStatus('A confirmação não corresponde à nova senha.');
      return;
    }

    setSenhaLoading(true);
    setSenhaStatus('');
    try {
      await request(`/usuarios/${user.idUsuario}/senha`, {
        method: 'PUT',
        body: JSON.stringify({ senhaAtual, novaSenha }),
      });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarNovaSenha('');
      setSenhaStatus('Senha alterada com sucesso.');
    } catch (error) {
      setSenhaStatus(error.message);
    } finally {
      setSenhaLoading(false);
    }
  }

=======
>>>>>>> 69501362b81f90787f0569269d692c69ed205fd3
  async function pickProfilePhoto() {
    setStatus('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setStatus('Permita o acesso às fotos para escolher uma foto de perfil.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.65,
        base64: true,
      });
      if (result.canceled) return;

      const selected = result.assets[0];
      if (!selected.base64) {
        setStatus('Não foi possível ler essa imagem. Escolha outra foto.');
        return;
      }
      if (selected.base64.length > 7 * 1024 * 1024) {
        setStatus('A foto ficou grande demais. Escolha uma imagem menor.');
        return;
      }

      updateField('fotoPerfil', `data:image/jpeg;base64,${selected.base64}`);
    } catch (error) {
      setStatus('Não foi possível abrir a galeria de imagens.');
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Meu perfil</Text>
      <Text style={styles.subtitle}>Dados de {profileLabel(user?.tipoUsuario || 'aluno')}</Text>

      <View style={styles.photoBlock}>
        {draft.fotoPerfil ? (
          <Image source={{ uri: draft.fotoPerfil }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.photoPlaceholder]}>
            <Text style={styles.photoInitial}>{(draft.nome || '?').trim().charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <FeedbackPressable style={styles.photoButton} onPress={pickProfilePhoto} disabled={loading}>
          <Text style={styles.photoButtonText}>{draft.fotoPerfil ? 'Trocar foto' : 'Adicionar foto de perfil'}</Text>
        </FeedbackPressable>
        {draft.fotoPerfil && (
          <FeedbackPressable onPress={() => updateField('fotoPerfil', null)} disabled={loading}>
            <Text style={styles.removePhoto}>Remover foto</Text>
          </FeedbackPressable>
        )}
      </View>

      <Text style={styles.label}>Nome completo</Text>
      <TextInput style={styles.input} value={draft.nome || ''} onChangeText={(value) => updateField('nome', value)} />
      <Text style={styles.label}>E-mail</Text>
      <TextInput style={styles.input} value={draft.email || ''} onChangeText={(value) => updateField('email', value)} keyboardType="email-address" autoCapitalize="none" />

      {profileFields.map(([field, label]) => (
        <View key={field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={styles.input}
            value={draft[field] || ''}
            onChangeText={(value) => updateField(field, ['matricula', 'siape'].includes(field) ? value.replace(/\D/g, '').slice(0, 7) : value)}
            keyboardType={['matricula', 'siape'].includes(field) ? 'number-pad' : 'default'}
            maxLength={['matricula', 'siape'].includes(field) ? 7 : undefined}
          />
        </View>
      ))}

      {!!status && <Text style={styles.status}>{status}</Text>}
      <FeedbackPressable style={styles.button} onPress={saveProfile} disabled={loading}>
        {loading ? <ActivityIndicator color="#112b3a" /> : <Text style={styles.buttonText}>Salvar alterações</Text>}
      </FeedbackPressable>
<<<<<<< HEAD

      <View style={styles.passwordSection}>
        <Text style={styles.sectionTitle}>Alterar senha</Text>
        <Text style={styles.passwordHint}>Para sua segurança, confirme a senha atual.</Text>
        <Text style={styles.label}>Senha atual</Text>
        <TextInput
          style={styles.input}
          value={senhaAtual}
          onChangeText={setSenhaAtual}
          secureTextEntry
          autoCapitalize="none"
        />
        <Text style={styles.label}>Nova senha</Text>
        <TextInput
          style={styles.input}
          value={novaSenha}
          onChangeText={setNovaSenha}
          secureTextEntry
          autoCapitalize="none"
        />
        <Text style={styles.label}>Confirmar nova senha</Text>
        <TextInput
          style={styles.input}
          value={confirmarNovaSenha}
          onChangeText={setConfirmarNovaSenha}
          secureTextEntry
          autoCapitalize="none"
        />
        {!!senhaStatus && <Text style={styles.status}>{senhaStatus}</Text>}
        <FeedbackPressable style={styles.button} onPress={changePassword} disabled={senhaLoading}>
          {senhaLoading ? <ActivityIndicator color="#112b3a" /> : <Text style={styles.buttonText}>Alterar senha</Text>}
        </FeedbackPressable>
      </View>
=======
>>>>>>> 69501362b81f90787f0569269d692c69ed205fd3
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1b4053', padding: 22, borderRadius: 20 },
<<<<<<< HEAD
  passwordSection: { marginTop: 28, paddingTop: 22, borderTopWidth: 1, borderTopColor: '#315267' },
  sectionTitle: { color: 'white', fontSize: 21, fontWeight: 'bold' },
  passwordHint: { color: '#b9c9d7', fontSize: 14, marginTop: 8 },
=======
>>>>>>> 69501362b81f90787f0569269d692c69ed205fd3
  backText: { color: '#b9c9d7', fontSize: 15 },
  title: { color: 'white', fontSize: 27, fontWeight: 'bold', marginTop: 18 },
  subtitle: { color: '#b9c9d7', fontSize: 15, marginTop: 8, marginBottom: 14 },
  photoBlock: { alignItems: 'center', marginVertical: 16 },
  photo: { width: 132, height: 132, borderRadius: 66, backgroundColor: '#315267' },
  photoPlaceholder: { justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#59d4b1' },
  photoInitial: { color: '#59d4b1', fontSize: 52, fontWeight: 'bold' },
  photoButton: { borderColor: '#59d4b1', borderWidth: 1, paddingVertical: 11, paddingHorizontal: 16, borderRadius: 10, marginTop: 12 },
  photoButtonText: { color: '#59d4b1', fontWeight: 'bold' },
  removePhoto: { color: '#ffcf9d', marginTop: 10 },
  label: { color: 'white', marginTop: 12, marginBottom: 7 },
  input: { backgroundColor: '#4a555f', borderRadius: 10, padding: 14, color: 'white', minHeight: 50, fontSize: 16 },
  status: { color: '#ffcf9d', marginTop: 12, lineHeight: 20 },
  button: { backgroundColor: '#59d4b1', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  buttonText: { fontWeight: 'bold', color: '#112b3a', fontSize: 15 },
});
