import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Boton, Encabezado, Fila, comun } from '@/components/ui';
import { C } from '@/constants/colores';
import { useApp } from '@/context/app-context';
import { useAuth } from '@/context/auth-context';
import { ALUMNO, DOCUMENTOS, DOC_ACENTOS, DocumentoTipo, Solicitud } from '@/data/datos';

type Paso = 'catalogo' | 'detalle' | 'confirmar' | 'exito';

export default function Solicitar() {
  const { usuario } = useAuth();
  const { crearSolicitud } = useApp();
  const [paso, setPaso] = useState<Paso>('catalogo');
  const [doc, setDoc] = useState<DocumentoTipo | null>(null);
  const [copias, setCopias] = useState(1);
  // Guarda la solicitud recién creada para mostrar su ficha de pago
  const [creada, setCreada] = useState<Solicitud | null>(null);

  // Cuando el alumno sale de esta pestaña, volvemos al catálogo
  useFocusEffect(
    useCallback(() => {
      return () => {
        setPaso('catalogo');
        setDoc(null);
        setCopias(1);
      };
    }, []),
  );

  function elegir(d: DocumentoTipo) {
    setDoc(d);
    setCopias(1);
    setPaso('detalle');
  }

  function confirmar() {
    if (!doc) return;
    const nueva = crearSolicitud(doc, copias);
    setCreada(nueva);
    setPaso('exito');
  }

  // Abre el menú de compartir del celular con la referencia de pago
  function compartirReferencia() {
    if (creada?.referenciaPago) Share.share({ message: `Referencia de pago: ${creada.referenciaPago}` });
  }

  // Éxito (ficha de pago)
  if (paso === 'exito' && creada) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <View style={styles.exitoArriba}>
          <View style={styles.exito}><Text style={{ fontSize: 30, color: '#fff' }}>✓</Text></View>
          <Text style={{ fontSize: 24, fontWeight: '800', color: '#fff' }}>Solicitud enviada</Text>
          <Text style={{ fontSize: 14, color: '#EDE9FE', marginTop: 4 }}>Guarda tu ficha para realizar el pago.</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View style={[comun.tarjeta, { padding: 0, overflow: 'hidden' }]}>
            <View style={{ backgroundColor: C.cream, padding: 16 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: C.purpleXL, textTransform: 'uppercase', letterSpacing: 1 }}>Ficha de pago</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: C.text, marginTop: 2 }}>{creada.id}</Text>
            </View>
            <View style={{ padding: 20 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: C.textMute, marginBottom: 8 }}>NÚMERO DE REFERENCIA</Text>
              <View style={styles.referencia}>
                <Text style={{ fontSize: 20, fontWeight: '900', color: C.purpleXL, letterSpacing: 1 }}>{creada.referenciaPago}</Text>
              </View>
              <Fila etiqueta="Documento" valor={creada.documento} />
              <Fila etiqueta="Copias" valor={String(creada.copias)} />
              <Fila etiqueta="Total a pagar" valor={`$${creada.monto}.00 MXN`} resaltar />
              <Fila etiqueta="Fecha límite de pago" valor={creada.fechaLimitePago || '—'} />
              <Fila etiqueta="Solicitante" valor={creada.nombreAlumno} />
              <TouchableOpacity style={styles.botonCopiar} onPress={compartirReferencia}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: C.purpleXL }}>Compartir referencia</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.aviso, { backgroundColor: '#FFF7ED', borderColor: '#FED7AA', marginTop: 16 }]}>
            <Text style={{ fontSize: 13, color: C.amber, lineHeight: 19 }}>
              Realiza el pago antes de la fecha límite utilizando esta referencia. Conserva tu comprobante hasta recibir el documento físico.
            </Text>
          </View>
          <View style={{ marginTop: 20 }}>
            <Boton texto="Nueva solicitud" onPress={() => { setPaso('catalogo'); setDoc(null); setCopias(1); }} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // Catálogo
  if (paso === 'catalogo' || !doc) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <Encabezado titulo="Solicitar documento" subtitulo="Elige el documento que necesitas" />
        <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
          <View style={[styles.aviso, { backgroundColor: '#EDE9FE', borderColor: C.lilac }]}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: C.purpleXL, lineHeight: 19 }}>
              🏫  Todos los documentos se entregan únicamente en formato físico en la ventanilla de Servicios Escolares.
            </Text>
          </View>
          {DOCUMENTOS.map(d => (
            <TouchableOpacity key={d.id} style={[comun.tarjeta, { flexDirection: 'row', alignItems: 'center' }]} onPress={() => elegir(d)}>
              <View style={[styles.icono, { backgroundColor: DOC_ACENTOS[d.id].fondo }]}><Text style={{ fontSize: 22 }}>{d.emoji}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: C.text }}>{d.nombre}</Text>
                <Text style={{ fontSize: 12, color: C.textMute, marginTop: 2 }}>{d.descripcion}</Text>
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: C.purpleXL }}>${d.costo} MXN</Text>
                  <Text style={{ fontSize: 12, color: C.textMute }}>🕒 {d.dias} días</Text>
                </View>
              </View>
              <Text style={{ color: C.textMute, fontSize: 20 }}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  // Detalle
  if (paso === 'detalle') {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <Encabezado titulo={doc.nombre} atras={() => setPaso('catalogo')} />
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View style={styles.hero}>
            <View style={styles.heroIcono}><Text style={{ fontSize: 30 }}>{doc.emoji}</Text></View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 8 }}>{doc.nombre}</Text>
            <Text style={{ fontSize: 14, color: '#DDD6FE', lineHeight: 20 }}>{doc.descripcion}</Text>
          </View>
          <View style={[comun.tarjeta, { paddingVertical: 4, marginBottom: 16 }]}>
            <Fila etiqueta="Costo" valor={`$${doc.costo}.00 MXN`} />
            <Fila etiqueta="Tiempo estimado" valor={`${doc.dias} días hábiles`} />
            <Fila etiqueta="Entrega" valor="Física en ventanilla" />
            <Fila etiqueta="Vigencia" valor="90 días desde emisión" />
          </View>
          <View style={comun.tarjeta}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 12 }}>Número de copias</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity style={[comun.circulo, { backgroundColor: C.cream, opacity: copias <= 1 ? 0.4 : 1 }]} disabled={copias <= 1} onPress={() => setCopias(c => Math.max(1, c - 1))}>
                <Text style={{ fontSize: 20, color: C.purple }}>−</Text>
              </TouchableOpacity>
              <Text style={{ flex: 1, textAlign: 'center', fontSize: 24, fontWeight: '700', color: C.text }}>{copias}</Text>
              <TouchableOpacity style={[comun.circulo, { backgroundColor: C.purple, opacity: copias >= 3 ? 0.4 : 1 }]} disabled={copias >= 3} onPress={() => setCopias(c => Math.min(3, c + 1))}>
                <Text style={{ fontSize: 20, color: '#fff' }}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ textAlign: 'center', fontSize: 12, color: C.textMute, marginTop: 8 }}>Máximo 3 copias por documento</Text>
            {copias > 1 && <Text style={{ textAlign: 'center', fontSize: 12, color: C.textMute, marginTop: 4 }}>Total: ${doc.costo * copias}.00 MXN</Text>}
          </View>
        </ScrollView>
        <View style={{ padding: 20 }}>
          <Boton texto={`Continuar — $${doc.costo * copias} MXN`} onPress={() => setPaso('confirmar')} />
        </View>
      </View>
    );
  }

  // Confirmar
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Encabezado titulo="Confirmar solicitud" atras={() => setPaso('detalle')} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.seccion}>Datos del estudiante</Text>
        <View style={[comun.tarjeta, { paddingVertical: 4, marginBottom: 20 }]}>
          <Fila etiqueta="Nombre" valor={usuario?.nombre || ALUMNO.nombre} />
          <Fila etiqueta="Matrícula" valor={usuario?.matricula || ALUMNO.matricula} />
          <Fila etiqueta="Carrera" valor={ALUMNO.carrera} />
          <Fila etiqueta="Cuatrimestre" valor={ALUMNO.cuatrimestre} />
          <Fila etiqueta="Correo" valor={usuario?.correo || ALUMNO.correo} />
        </View>
        <Text style={styles.seccion}>Detalle del documento</Text>
        <View style={[comun.tarjeta, { paddingVertical: 4, marginBottom: 20 }]}>
          <Fila etiqueta="Documento" valor={doc.nombre} />
          <Fila etiqueta="Copias" valor={String(copias)} />
          <Fila etiqueta="Importe" valor={`$${doc.costo * copias}.00 MXN`} resaltar />
          <Fila etiqueta="Tiempo estimado" valor={`${doc.dias} días hábiles`} />
        </View>
        <View style={[styles.aviso, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
          <Text style={{ fontSize: 12, color: C.green, lineHeight: 18 }}>
            Al confirmar tu solicitud, Servicios Escolares la recibirá y comenzará a procesarla.
          </Text>
        </View>
      </ScrollView>
      <View style={{ padding: 20 }}>
        <Boton texto="Confirmar solicitud" onPress={confirmar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  icono: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  hero: { backgroundColor: C.purple, borderRadius: 24, padding: 24, marginBottom: 20 },
  heroIcono: { width: 60, height: 60, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  seccion: { fontSize: 11, fontWeight: '600', color: C.purpleXL, textTransform: 'uppercase', marginBottom: 8, letterSpacing: 0.5 },
  aviso: { borderWidth: 1, borderRadius: 16, padding: 16 },
  exitoArriba: { backgroundColor: C.purple, alignItems: 'center', paddingTop: 70, paddingBottom: 28, paddingHorizontal: 20 },
  exito: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  referencia: { backgroundColor: C.bg, borderWidth: 1, borderStyle: 'dashed', borderColor: C.purpleL, borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  botonCopiar: { backgroundColor: C.cream, borderRadius: 16, paddingVertical: 12, alignItems: 'center', marginTop: 16 },
});
