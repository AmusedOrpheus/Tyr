import { Text, View } from "react-native";

type Props = {
  label: string;
  tone?: "green" | "amber" | "red" | "blue" | "gray";
};

const tones = {
  green: { backgroundColor: "#dff4e8", color: "#14532d" },
  amber: { backgroundColor: "#fff2cc", color: "#854d0e" },
  red: { backgroundColor: "#ffe0dd", color: "#991b1b" },
  blue: { backgroundColor: "#dbeafe", color: "#1e3a8a" },
  gray: { backgroundColor: "#e5e7eb", color: "#374151" }
};

export function StatusPill({ label, tone = "gray" }: Props) {
  const colors = tones[tone];

  return (
    <View style={{ backgroundColor: colors.backgroundColor, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
      <Text style={{ color: colors.color, fontSize: 12, fontWeight: "700" }}>{label}</Text>
    </View>
  );
}
