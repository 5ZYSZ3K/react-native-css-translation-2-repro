import { Text, View } from "react-native";

/**
 * Bug repro: combining translate-x-2 and translate-y-2 results in doubled transforms.
 *
 * Expected: transform: [{translateX: 8}, {translateY: 8}]   → moves 8px right, 8px down
 * Actual:   transform: [{translateX: 8}, {translateY: 8}, {translateX: 8}, {translateY: 8}]
 *             → moves 16px right, 16px down
 *
 * Root cause in react-native-css applyValue():
 *   target.transform = transformArray.filter(t => !(prop in t));
 * When prop === "translate", existing entries are [{translateX: 8}, {translateY: 8}].
 * The filter checks `"translate" in {translateX: 8}` → false, so removes nothing.
 * The second class's parsed [{translateX: 8}, {translateY: 8}] is pushed on top,
 * resulting in 4 entries.
 */
export default function Index() {
  const BOX = "h-8 w-8 absolute";
  const ANCHOR = "top-0 left-0";

  return (
    <View className="flex-1 bg-white p-8 pt-20 gap-4">
      <View className="border border-gray-400 p-3">
        <Text className="mb-2 text-sm text-gray-500">
          Issue - child of a component with ` -translate-x-1/4 -translate-y-1/4`
          inherits those rules and doesn't use its own{" "}
        </Text>
        <View className="w-50 h-20 border border-red-500">
          <View
            className={`absolute left-1/2 top-1/2 -translate-x-1/4 -translate-y-1/4 w-10 h-10 bg-yellow-500`}
          >
            <View className="w-5 h-5 bg-blue-500 translate-x-20 translate-y-10" />
          </View>
        </View>
      </View>

      <View className="border border-gray-400 p-3">
        <Text className="mb-2 text-sm text-gray-500">
          How it should be working (using `style` prop)
        </Text>
        <View className="w-50 h-20 border border-red-500">
          <View
            className={`absolute left-1/2 top-1/2 w-10 h-10 bg-yellow-500`}
            style={{
              transform: [{ translateX: "-50%" }, { translateY: "-50%" }],
            }}
          >
            <View
              className="w-5 h-5 bg-blue-500"
              style={{ transform: [{ translateX: 80 }, { translateY: 40 }] }}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
