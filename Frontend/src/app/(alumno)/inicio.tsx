import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Cabecera, Insignia, comun } from '@/components/ui';
import { C } from '@/constants/colores';
import { useApp } from '@/context/app-context';
import { useAuth } from '@/context/auth-context';
import { ALUMNO, DOC_ACENTOS, buscarDocumento } from '@/data/datos';

export default function Inicio() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { solicitudes } = useApp();
  const matricula = usuario?.matricula || ALUMNO.matricula;
  // Mostramos solo nombre y primer apellido
  const nombre = (usuario?.nombre || 'Alumno').split(' ').slice(0, 2).join(' ');
  const mias = solicitudes.filter(s => s.matricula === matricula);
  const stats = [
    { etiqueta: 'Activas', valor: mias.filter(s => s.estado !== 'entregado').length, color: '#FDE68A' },
    { etiqueta: 'En preparación', valor: mias.filter(s => s.estado === 'preparacion').length, color: '#A5F3FC' },
    { etiqueta: 'Entregadas', valor: mias.filter(s => s.estado === 'entregado').length, color: '#BBF7D0' },
  ];
  // Las 5 solicitudes más recientes (la última creada va primero)
  const recientes = [...mias].reverse().slice(0, 5);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Cabecera>
        <Text style={styles.saludo}>HOLA</Text>
        <Text style={styles.nombre}>{nombre}</Text>
        <Text style={styles.sub}>{matricula ? `Mat. ${matricula}` : (usuario?.correo || '')}</Text>
        <View style={styles.stats}>
          {stats.map(s => (
            <View key={s.etiqueta} style={styles.stat}>
              <Text style={{ fontSize: 24, fontWeight: '800', color: s.color }}>{s.valor}</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#fff', marginTop: 4, textAlign: 'center' }}>{s.etiqueta}</Text>
            </View>
          ))}
        </View>
      </Cabecera>

      <View style={{ paddingHorizontal: 20, marginTop: -18 }}>
        <TouchableOpacity style={[comun.boton, { backgroundColor: C.purpleL, elevation: 4 }]} onPress={() => router.push('/solicitar')}>
          <Text style={comun.botonTexto}>＋  Solicitar documento</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {recientes.length > 0 ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: C.text }}>Tus documentos</Text>
              <TouchableOpacity onPress={() => router.push('/mis-solicitudes')}>
                <Text style={{ fontSize: 12, fontWeight: '500', color: C.purpleL }}>Ver todas</Text>
              </TouchableOpacity>
            </View>
            <View style={{ gap: 10 }}>
              {recientes.map(s => {
                const doc = buscarDocumento(s.documento);
                // Cada tipo de documento tiene su color; si no lo encuentra usa el del historial
                const acento = DOC_ACENTOS[doc?.id ?? 'historial'];
                return (
                  <TouchableOpacity
                    key={s.id}
                    style={[comun.tarjeta, { flexDirection: 'row', alignItems: 'center', borderLeftWidth: 5, borderLeftColor: acento.color }]}
                    onPress={() => router.push({ pathname: '/mis-solicitudes', params: { id: s.id } })}>
                    <View style={[styles.icono, { backgroundColor: acento.fondo }]}>
                      <Text style={{ fontSize: 18 }}>{doc?.emoji ?? '📄'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: C.text }}>{s.documento}</Text>
                      <Text style={{ fontSize: 12, color: C.textMute, marginVertical: 4 }}>{s.id}</Text>
                      <Insignia estado={s.estado} />
                    </View>
                    <Text style={{ color: C.textMute, fontSize: 20 }}>›</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : (
          <View style={[comun.tarjeta, { alignItems: 'center', paddingVertical: 24 }]}>
            <Text style={{ fontSize: 28, marginBottom: 8 }}>📋</Text>
            <Text style={{ fontSize: 14, fontWeight: '600', color: C.text }}>Sin solicitudes activas</Text>
            <Text style={{ fontSize: 12, color: C.textMute, marginTop: 4, textAlign: 'center' }}>
              Toca el botón morado de arriba para realizar tu primer trámite.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  saludo: { fontSize: 11, color: '#DDD6FE', fontWeight: '700', letterSpacing: 1 },
  nombre: { fontSize: 24, fontWeight: '800', color: '#fff', marginTop: 2 },
  sub: { fontSize: 12, color: '#EDE9FE', marginTop: 2 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 20 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 4 },
  icono: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
});
