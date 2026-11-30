// Pantalla de crear cuenta: al llamarse registro.tsx crea la ruta "/registro"
// Se llega desde el login con router.push('/registro')

import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Boton, Cabecera, Selector, comun } from "@/components/ui";
import { C } from "@/constants/colores";
import { CARRERAS, CUATRIMESTRES, PATRON_MATRICULA } from "@/data/datos";
import { registrarAlumno } from "@/services/auth-api";

export default function Registro() {
  const router = useRouter();
  // Guarda lo que se escribe en cada campo
  const [nombre, setNombre] = useState("");
  const [matricula, setMatricula] = useState("");
  const [carrera, setCarrera] = useState("");
  const [cuatrimestre, setCuatrimestre] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // El correo se arma solo con la matrícula, el alumno no lo escribe
  const correo = matricula ? `${matricula}@upv.edu.mx` : "";

  // Solo deja escribir números y máximo 7 dígitos
  function cambiarMatricula(texto: string) {
    setMatricula(texto.replace(/\D/g, "").slice(0, 7));
  }

  // Se ejecuta al presionar "Registrarme"
  async function registrar() {
    if (!nombre.trim() || !matricula || !carrera || !cuatrimestre || !password || !confirmar) {
      setError("Completa todos los campos");
      return;
    }
    if (!PATRON_MATRICULA.test(matricula)) {
      setError("La matrícula debe seguir el formato AA30XXX, por ejemplo 2530005");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (password !== confirmar) {
      setError("Las contraseñas no coinciden");
      return;
    }
    // Evita enviar la petición dos veces si ya está cargando
    if (cargando) return;

    setCargando(true);
    try {
      await registrarAlumno({
        nombre: nombre.trim(),
        matricula,
        carrera,
        // parseInt("6°") da 6, que es lo que espera el servidor
        cuatrimestre: parseInt(cuatrimestre, 10),
        correo,
        password,
      });
      setError("");
      Alert.alert("Cuenta creada", "Ya puedes iniciar sesión con tu matrícula o correo.", [
        { text: "Aceptar", onPress: () => router.back() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView keyboardShouldPersistTaps="handled">
        {/* ---------- Parte de arriba: título y botón para regresar ---------- */}
        <Cabecera>
          <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
            <Text style={{ color: "#DDD6FE", fontSize: 14 }}>‹ Inicio</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 28, fontWeight: "800", color: "#fff" }}>Crear cuenta</Text>
          <Text style={{ fontSize: 13, color: "#DDD6FE", marginTop: 4 }}>
            Ingresa tus datos institucionales
          </Text>
        </Cabecera>

        {/* ---------- Formulario ---------- */}
        <View style={{ padding: 24 }}>
          <View style={{ backgroundColor: C.cream, borderRadius: 16, padding: 16, marginBottom: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: C.purple }}>Datos de tu cuenta</Text>
            <Text style={{ fontSize: 12, color: C.textMute, marginTop: 4 }}>
              Usaremos esta información en tus solicitudes y perfil.
            </Text>
          </View>

          <Text style={comun.etiqueta}>Nombre completo</Text>
          <TextInput
            style={comun.input}
            placeholder="Escribe tu nombre completo"
            placeholderTextColor={C.textMute}
            autoCapitalize="words"
            value={nombre}
            onChangeText={setNombre}
          />

          <Text style={[comun.etiqueta, { marginTop: 16 }]}>Matrícula</Text>
          <TextInput
            style={comun.input}
            placeholder="Ej. 2530005"
            placeholderTextColor={C.textMute}
            keyboardType="number-pad"
            value={matricula}
            onChangeText={cambiarMatricula}
          />
          <Text style={{ fontSize: 12, color: C.textMute, marginTop: 6 }}>
            7 dígitos: año de ingreso + 30 + tres números asignados.
          </Text>

          <Text style={[comun.etiqueta, { marginTop: 16 }]}>Carrera</Text>
          <Selector
            valor={carrera}
            opciones={CARRERAS}
            placeholder="Selecciona tu carrera"
            onChange={setCarrera}
          />

          <Text style={[comun.etiqueta, { marginTop: 16 }]}>Cuatrimestre</Text>
          <Selector
            valor={cuatrimestre}
            opciones={CUATRIMESTRES}
            placeholder="Selecciona tu cuatrimestre"
            onChange={setCuatrimestre}
          />

          <Text style={[comun.etiqueta, { marginTop: 16 }]}>Correo institucional</Text>
          {/* editable={false} porque se genera con la matrícula */}
          <TextInput
            style={[comun.input, { backgroundColor: C.cream }]}
            placeholder="2530005@upv.edu.mx"
            placeholderTextColor={C.textMute}
            editable={false}
            value={correo}
          />
          <Text style={{ fontSize: 12, color: C.textMute, marginTop: 6 }}>
            Se genera automáticamente con tu matrícula.
          </Text>

          <Text style={[comun.etiqueta, { marginTop: 16 }]}>Contraseña</Text>
          <TextInput
            style={comun.input}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor={C.textMute}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text style={[comun.etiqueta, { marginTop: 16 }]}>Confirmar contraseña</Text>
          <TextInput
            style={comun.input}
            placeholder="Repite tu contraseña"
            placeholderTextColor={C.textMute}
            secureTextEntry
            value={confirmar}
            onChangeText={setConfirmar}
          />

          <View style={{ marginTop: 24 }}>
            <Boton texto={cargando ? "Creando cuenta..." : "Registrarme"} onPress={registrar} />
          </View>
          {error ? (
            <Text style={{ color: C.red, fontSize: 13, textAlign: "center", marginTop: 14 }}>{error}</Text>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
