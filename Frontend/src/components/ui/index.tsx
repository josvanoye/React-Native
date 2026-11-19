/**
 * components/ui — Componentes en inglés para las pantallas nuevas del equipo.
 * Icon usa lucide-react-native (mismos nombres que Feather).
 */
import { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as LucideIcons from 'lucide-react-native';

import { colors as C } from '@/constants/theme';
import { STATUS_LABELS } from '@/data/mock';

// ── Icon ─────────────────────────────────────────────────────────────────────
// Uso: <Icon name="user" size={20} color="#fff" />
const iconMap: Record<string, any> = {
  user: LucideIcons.User,
  plus: LucideIcons.Plus,
  minus: LucideIcons.Minus,
  check: LucideIcons.Check,
  'check-circle': LucideIcons.CheckCircle,
  'chevron-right': LucideIcons.ChevronRight,
  'chevron-left': LucideIcons.ChevronLeft,
  'alert-circle': LucideIcons.AlertCircle,
  clock: LucideIcons.Clock,
  list: LucideIcons.List,
  'bar-chart-2': LucideIcons.BarChart2,
  shield: LucideIcons.Shield,
  file: LucideIcons.File,
  bell: LucideIcons.Bell,
  settings: LucideIcons.Settings,
  x: LucideIcons.X,
  search: LucideIcons.Search,
};

export function Icon({ name, size = 20, color = C.text }: { name: string; size?: number; color?: string }) {
  const LucideIcon = iconMap[name] ?? LucideIcons.File;
  return <LucideIcon size={size} color={color} />;
}

// ── Header ───────────────────────────────────────────────────────────────────
// Uso: <Header bg={c.purple} style={...}>{children}</Header>
export function Header({
  bg = C.purple,
  style,
  children,
}: {
  bg?: string;
  style?: ViewStyle;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        { backgroundColor: bg, paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 24 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

// ── SubHeader ────────────────────────────────────────────────────────────────
// Uso: <SubHeader title="Detalle" onBack={() => router.back()} />
export function SubHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: C.card,
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {onBack && (
        <Pressable onPress={onBack} hitSlop={8}>
          <Icon name="chevron-left" size={22} color={C.purple} />
        </Pressable>
      )}
      <Text style={{ fontSize: 18, fontWeight: '700', color: C.text, flex: 1 }}>{title}</Text>
    </View>
  );
}

// ── Button ───────────────────────────────────────────────────────────────────
// Uso: <Button title="Confirmar" onPress={fn} style={...} />
export function Button({
  title,
  onPress,
  style,
  color = C.purple,
}: {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  color?: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[{ backgroundColor: color, borderRadius: 16, paddingVertical: 15, alignItems: 'center' }, style]}
    >
      <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>{title}</Text>
    </TouchableOpacity>
  );
}

// ── GradientButton ───────────────────────────────────────────────────────────
// Uso: <GradientButton title="Solicitar" icon="plus" onPress={fn} />
export function GradientButton({
  title,
  icon,
  onPress,
}: {
  title: string;
  icon?: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: C.purple,
        borderRadius: 16,
        paddingVertical: 15,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      {icon && <Icon name={icon} size={18} color="#fff" />}
      <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>{title}</Text>
    </TouchableOpacity>
  );
}

// ── StatusBadge ──────────────────────────────────────────────────────────────
// Uso: <StatusBadge status="preparacion" />
const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  solicitud:   { bg: '#EFF6FF', text: '#1D4ED8' },
  preparacion: { bg: '#FEF3C7', text: '#B45309' },
  listo:       { bg: '#D1FAE5', text: '#047857' },
  entregado:   { bg: '#E5E7EB', text: '#374151' },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_COLORS[status] ?? { bg: '#F3F4F6', text: '#4B5563' };
  const label = (STATUS_LABELS as Record<string, string>)[status] ?? status;
  return (
    <View style={{ backgroundColor: s.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' }}>
      <Text style={{ color: s.text, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

// ── InfoRow ──────────────────────────────────────────────────────────────────
// Uso: <InfoRow label="Nombre" value="Sofía" strong />
export function InfoRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        backgroundColor: C.card,
      }}
    >
      <Text style={{ fontSize: 13, color: C.textMute }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: strong ? '700' : '500', color: strong ? C.purpleL : C.text }}>
        {value}
      </Text>
    </View>
  );
}

// ── Sheet ────────────────────────────────────────────────────────────────────
// Uso: <Sheet visible={open} onClose={() => setOpen(false)}>{children}</Sheet>
export function Sheet({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
      <View
        style={{
          backgroundColor: C.card,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 24,
          maxHeight: '80%',
        }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>{children}</ScrollView>
      </View>
    </Modal>
  );
}
