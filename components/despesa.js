import { Pressable, Text, StyleSheet, TouchableOpacity, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export function Despesa({ data, onDelete, onSelect, selecionado }) {
  const formatarData = (dataString) => {
    const data = new Date(dataString + 'T00:00:00');
    return data.toLocaleDateString('pt-BR');
  };

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.container,
        selecionado && styles.selecionado,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.valor}>R$ {parseFloat(data.valor).toFixed(2)}</Text>
          <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
            <MaterialIcons name="delete" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.descricao}>{data.descricao}</Text>
        
        <View style={styles.detalhes}>
          <View style={styles.categoriaContainer}>
            <MaterialIcons name="label" size={16} color="#6b7280" />
            <Text style={styles.categoria}>{data.categoria}</Text>
          </View>
          <View style={styles.dataContainer}>
            <MaterialIcons name="event" size={16} color="#6b7280" />
            <Text style={styles.data}>{formatarData(data.data)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.Create({
  container: {
    backgroundColor: "#f3f4f6",
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selecionado: {
    borderColor: "#3b82f6",
    backgroundColor: "#eff6ff",
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  valor: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ef4444",
  },
  deleteButton: {
    padding: 4,
  },
  descricao: {
    fontSize: 16,
    color: "#374151",
    marginBottom: 8,
  },
  detalhes: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  categoriaContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dataContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  categoria: {
    marginLeft: 4,
    fontSize: 14,
    color: "#6b7280",
  },
  data: {
    marginLeft: 4,
    fontSize: 14,
    color: "#6b7280",
  },
});