import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Cabecera, comun } from '@/components/ui';
import { C } from '@/constants/colores';
import { useAuth } from '@/context/auth-context';
import { ALUMNO } from '@/data/datos';

export default function Perfil() {
  const router = useRouter();
  const { usuario, cerrarSesion } = useAuth();
  const nombre = usuario?.nombre || ALUMNO.nombre;
  const matricula = usuario?.matricula || ALUMNO.matricula;
  const correoUsuario = usuario?.correo || ALUMNO.correo;
  const [editando, setEditando] = useState(false);

  // Estado de la ventana de cambiar contraseña
  const [passwordAbierto, setPasswordAbierto] = useState(false);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [errorPassword, setErrorPassword] = useState('');
  const [cambiada, setCambiada] = useState(false);

  // Limpia los campos y abre la ventana
  function abrirPassword() {
    setActual('');
    setNueva('');
    setConfirmar('');
    setErrorPassword('');
    setCambiada(false);
    setPasswordAbierto(true);
  }

  function guardarPassword() {
    if (!actual || !nueva || !confirmar) {
      setErrorPassword('Completa todos los campos');
      return;
    }
    if (nueva.length < 8) {
      setErrorPassword('La nueva contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (nueva !== confirmar) {
      setErrorPassword('Las contraseñas nuevas no coinciden');
      return;
    }
    // TODO: aquí hay que llamar al servidor para cambiar la contraseña de verdad
    // (en auth-api.ts todavía no existe esa función)
    setErrorPassword('');
    setCambiada(true);
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Cabecera>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#fff' }}>Mi perfil</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20 }}>
          <View style={styles.avatar}><Text style={{ fontSize: 30 }}>🎓</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}>{nombre}</Text>
            <Text style={{ fontSize: 12, color: '#EDE9FE' }}>Matrícula: {matricula}</Text>
            <Text style={{ fontSize: 12, color: '#EDE9FE' }}>{ALUMNO.carrera} · {ALUMNO.cuatrimestre}</Text>
          </View>
          <TouchableOpacity style={styles.editar} onPress={() => setEditando(v => !v)}>
            <Text style={{ fontSize: 15 }}>✏️</Text>
          </TouchableOpacity>
        </View>
      </Cabecera>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {editando && (
          <View style={[comun.tarjeta, { borderColor: C.purpleL }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: C.purpleXL, textTransform: 'uppercase' }}>Editar datos</Text>
              <TouchableOpacity onPress={() => setEditando(false)}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: C.purpleL }}>Guardar</Text>
              </TouchableOpacity>
            </View>
            {[['Nombre', nombre], ['Correo', correoUsuario], ['Teléfono', ALUMNO.telefono]].map(([etiqueta, valor]) => (
              <View key={etiqueta} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Text style={{ fontSize: 11, color: C.textMute }}>{etiqueta}</Text>
                <TextInput defaultValue={valor} style={{ fontSize: 14, color: C.text, paddingVertical: 4 }} />
              </View>
            ))}
          </View>
        )}

        <View style={[comun.tarjeta, { paddingVertical: 4 }]}>
          {['✉️  ' + correoUsuario, '📞  ' + ALUMNO.telefono, '🏫  Universidad Politécnica de Victoria'].map(t => (
            <Text key={t} style={{ fontSize: 14, color: C.text, paddingVertical: 12 }}>{t}</Text>
          ))}
        </View>

        <View style={[comun.tarjeta, { padding: 0, overflow: 'hidden' }]}>
          <View style={{ backgroundColor: C.cream, paddingHorizontal: 16, paddingVertical: 10 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: C.textMute, textTransform: 'uppercase', letterSpacing: 1 }}>Seguridad</Text>
          </View>
          <TouchableOpacity style={styles.fila} onPress={abrirPassword}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: C.text }}>⚙️  Cambiar contraseña</Text>
            <Text style={{ color: C.textMute, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[comun.boton, { backgroundColor: '#FEF2F2' }]} onPress={() => { cerrarSesion(); router.replace('/'); }}>
          <Text style={{ color: '#EF4444', fontWeight: '500', fontSize: 14 }}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Ventana para cambiar la contraseña */}
      <Modal visible={passwordAbierto} transparent animationType="slide" onRequestClose={() => setPasswordAbierto(false)}>
        <View style={styles.fondoModal}>
          <View style={styles.modal}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: C.text }}>Cambiar contraseña</Text>
            <Text style={{ fontSize: 14, color: C.textMute, marginTop: 4, marginBottom: 20 }}>
              Protege tu cuenta con una contraseña nueva de al menos 8 caracteres.
            </Text>

            {cambiada ? (
              <View style={{ backgroundColor: '#DCFCE7', borderRadius: 16, padding: 16, marginBottom: 20 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: C.green }}>✓  Tu contraseña se actualizó correctamente.</Text>
              </View>
            ) : (
              <View style={{ marginBottom: 16 }}>
                <Text style={comun.etiqueta}>Contraseña actual</Text>
                <TextInput style={comun.input} secureTextEntry value={actual} onChangeText={setActual}
                  placeholder="Ingresa tu contraseña actual" placeholderTextColor={C.textMute} />
                <Text style={[comun.etiqueta, { marginTop: 12 }]}>Nueva contraseña</Text>
                <TextInput style={comun.input} secureTextEntry value={nueva} onChangeText={setNueva}
                  placeholder="Mínimo 8 caracteres" placeholderTextColor={C.textMute} />
                <Text style={[comun.etiqueta, { marginTop: 12 }]}>Confirmar contraseña</Text>
                <TextInput style={comun.input} secureTextEntry value={confirmar} onChangeText={setConfirmar}
                  placeholder="Repite la nueva contraseña" placeholderTextColor={C.textMute} />
                {errorPassword ? <Text style={{ color: C.red, fontSize: 13, fontWeight: '600', marginTop: 12 }}>{errorPassword}</Text> : null}
              </View>
            )}

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity style={[comun.boton, { flex: 1, backgroundColor: C.cream }]} onPress={() => setPasswordAbierto(false)}>
                <Text style={{ color: C.purpleXL, fontWeight: '700', fontSize: 14 }}>{cambiada ? 'Cerrar' : 'Cancelar'}</Text>
              </TouchableOpacity>
              {!cambiada && (
                <TouchableOpacity style={[comun.boton, { flex: 1, backgroundColor: C.purple }]} onPress={guardarPassword}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Actualizar</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 64, height: 64, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  editar: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  fondoModal: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(43,27,63,0.48)' },
  modal: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 32 },
});
