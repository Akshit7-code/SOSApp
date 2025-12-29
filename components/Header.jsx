import { StyleSheet, Text, View } from "react-native";

const Header = ({ title, onBackPress }) => {
  return (
    <View style={styles.header}>
      
      {/* Left: Arrow or empty space */}
      {/* <View style={styles.side}>
        {title !== "HOME" && (
          <TouchableOpacity onPress={onBackPress}>
            <Ionicons name="arrow-back" size={26} color="#e0e0df" />
          </TouchableOpacity>
        )}
      </View> */}

      {/* Center: Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Right: Placeholder to balance layout */}
      <View style={styles.side} />
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  header: {
    width: "100%",
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  side: {
    width: 26, // same as icon width
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#e0e0df",
    textAlign: "center",
    flex: 1, // take remaining space
  },
});
