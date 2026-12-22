import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export const colors = {
  ink: "#192F46",
  muted: "#64778A",
  teal: "#147E80",
  pale: "#E8F4F2",
  paper: "#F3F6F8",
  white: "#FFFFFF",
  line: "#DFE7EC",
  amber: "#8E641B",
  amberBg: "#FFF5DF",
  red: "#A73D3D",
};
export function Card({ children }: { children: ReactNode }) {
  return <View style={s.card}>{children}</View>;
}
export function Title({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={s.titleBlock}>
      <Text style={s.title}>{title}</Text>
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}
export function Notice({
  children,
  warm = false,
}: {
  children: ReactNode;
  warm?: boolean;
}) {
  return (
    <View style={[s.notice, warm && { backgroundColor: colors.amberBg }]}>
      <Text style={[s.noticeText, warm && { color: colors.amber }]}>
        {children}
      </Text>
    </View>
  );
}
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[s.buttonText, secondary && { color: colors.ink }]}>
        {label}
      </Text>
    </Pressable>
  );
}
export function Link({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.link}>
      <Text style={s.linkText}>{label}</Text>
    </Pressable>
  );
}
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
  hint?: string;
}) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      {hint ? <Text style={s.smallHint}>{hint}</Text> : null}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={s.choices}
      >
        {(Object.entries(options) as [T, string][]).map(([key, text]) => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${text}`}
            accessibilityState={{ checked: key === value }}
            onPress={() => onChange(key)}
            style={({ pressed }) => [
              s.chip,
              key === value && s.chipSelected,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[s.chipText, key === value && s.chipTextSelected]}>
              {text}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  maxLength = 80,
  testID,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  testID?: string;
}) {
  return (
    <View style={[s.field, multiline ? undefined : s.gridField]}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        autoComplete="off"
        autoCapitalize="none"
        maxLength={maxLength}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor="#8A9BA7"
        style={[
          s.input,
          multiline && { minHeight: 92, textAlignVertical: "top" },
        ]}
      />
    </View>
  );
}
export function Grid({ children }: { children: ReactNode }) {
  return <View style={s.grid}>{children}</View>;
}
export function Check({
  label,
  checked,
  onChange,
  testID,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={s.checkRow}
    >
      <View
        style={[
          s.checkbox,
          checked && { backgroundColor: colors.teal, borderColor: colors.teal },
        ]}
      >
        <Text style={s.checkmark}>{checked ? "✓" : ""}</Text>
      </View>
      <Text style={s.checkText}>{label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 19,
    padding: 21,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  titleBlock: { marginBottom: 19, gap: 7 },
  title: { fontSize: 19, fontWeight: "700", color: colors.ink, lineHeight: 26 },
  hint: { fontSize: 13, lineHeight: 21, color: colors.muted },
  field: { marginBottom: 19 },
  gridField: { flexGrow: 1, flexBasis: 230, minWidth: 0 },
  label: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 20,
    color: colors.ink,
    marginBottom: 9,
  },
  smallHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginTop: -4,
    marginBottom: 9,
  },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FAFCFD",
    justifyContent: "center",
  },
  chipSelected: { backgroundColor: colors.pale, borderColor: colors.teal },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: "500" },
  chipTextSelected: { color: colors.teal, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 13,
    backgroundColor: "#FAFCFD",
    color: colors.ink,
    fontSize: 15,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 13 },
  notice: {
    backgroundColor: colors.pale,
    borderRadius: 12,
    padding: 15,
    marginBottom: 16,
  },
  noticeText: { color: colors.teal, fontSize: 12, lineHeight: 20 },
  button: {
    minHeight: 51,
    backgroundColor: colors.teal,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#C8D7DE",
  },
  buttonText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 14,
    textAlign: "center",
  },
  link: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 2,
  },
  linkText: { fontSize: 12, color: colors.teal, fontWeight: "600" },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 12,
    minHeight: 50,
  },
  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#9AB2BC",
    alignItems: "center",
    justifyContent: "center",
  },
  checkmark: { fontSize: 15, color: colors.white, fontWeight: "700" },
  checkText: { flex: 1, fontSize: 13, lineHeight: 21, color: colors.ink },
});
