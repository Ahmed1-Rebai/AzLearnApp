import { Check } from "@/components/icons";
import { View } from "react-native";
import { useTheme } from "@/theme/provider";
import { Divider, Group, ListRow } from "./list-row";

type Option<T extends string> = { value: T; label: string };

// A single choice shown as rows; the chosen one carries a check and is announced as selected.
export function Choice<T extends string>({
  title,
  value,
  options,
  onChange,
}: {
  title: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <Group title={title}>
      {options.map((o, i) => (
        <View key={o.value}>
          {i > 0 ? <Divider /> : null}
          <ListRow
            title={o.label}
            selected={o.value === value}
            onPress={() => onChange(o.value)}
            trailing={
              o.value === value ? (
                <Check size={20} color={colors.primaryText} aria-hidden />
              ) : (
                <View />
              )
            }
          />
        </View>
      ))}
    </Group>
  );
}
