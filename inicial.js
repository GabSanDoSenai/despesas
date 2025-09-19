import {
  View,
  Button,
  StyleSheet,
  TextInput,
  Alert,
  FlatList,
  Text,
  ScrollView,
} from "react-native";
import { usarBD } from "./hooks/usarBD";
import React, { useEffect, useState } from "react";
import { Despesa } from "./components/despesa";
import { Picker } from '@react-native-picker/picker';

export function Index() {
  const [id, setId] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [pesquisa, setPesquisa] = useState("");
  const [despesas, setDespesas] = useState([]);
  const [itemSelecionado, setItemSelecionado] = useState(null);
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  const [relatorios, setRelatorios] = useState({
    categorias: [],
    meses: [],
    total: 0
  });

  const despesasBD = usarBD();

  const categorias = [
    "Alimentação", "Transporte", "Moradia", "Saúde", "Educação",
    "Lazer", "Vestuário", "Tecnologia", "Outros"
  ];

  const [focusDescricao, setFocusDescricao] = useState(false);
  const [focusValor, setFocusValor] = useState(false);
  const [focusData, setFocusData] = useState(false);
  const [focusPesquisa, setFocusPesquisa] = useState(false);

  async function listar() {
    try {
      const captura = await despesasBD.read(pesquisa);
      setDespesas(captura);
    } catch (error) {
      console.log(error);
    }
  }

  async function carregarRelatorios() {
    try {
      const [categorias, meses, total] = await Promise.all([
        despesasBD.getRelatorioCategoria(),
        despesasBD.getRelatorioMes(),
        despesasBD.getTotal()
      ]);
      
      setRelatorios({ categorias, meses, total });
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    listar();
  }, [pesquisa]);

  useEffect(() => {
    carregarRelatorios();
  }, [despesas]);

  const remove = async (id) => {
    Alert.alert(
      "Confirmar exclusão",
      "Deseja realmente excluir esta despesa?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await despesasBD.remove(id);
              await listar();
            } catch (error) {
              console.log(error);
            }
          }
        }
      ]
    );
  };

  const selecionar = (item) => {
    setId(String(item.id));
    setDescricao(item.descricao);
    setValor(String(item.valor));
    setCategoria(item.categoria);
    setData(item.data);
    setItemSelecionado(Number(item.id));
  };

  async function salvar() {
    if (!descricao.trim()) {
      return Alert.alert("Descrição", "A descrição é obrigatória!");
    }

    if (isNaN(valor) || parseFloat(valor) <= 0) {
      return Alert.alert("Valor", "O valor precisa ser um número válido!");
    }

    if (!categoria) {
      return Alert.alert("Categoria", "Selecione uma categoria!");
    }

    try {
      const item = await despesasBD.create({
        descricao,
        valor: parseFloat(valor),
        categoria,
        data,
      });

      Alert.alert("Sucesso", "Despesa cadastrada com ID: " + item.idDespesa);
      
      await listar();
      
      // Limpar campos
      setDescricao("");
      setValor("");
      setCategoria("");
      setData(new Date().toISOString().split('T')[0]);
      setId("");
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Erro ao salvar despesa");
    }
  }

  async function atualizarDespesa() {
    if (!id) {
      return Alert.alert("Seleção", "Selecione uma despesa para atualizar!");
    }

    if (!descricao.trim()) {
      return Alert.alert("Descrição", "A descrição é obrigatória!");
    }

    if (isNaN(valor) || parseFloat(valor) <= 0) {
      return Alert.alert("Valor", "O valor precisa ser um número válido!");
    }

    if (!categoria) {
      return Alert.alert("Categoria", "Selecione uma categoria!");
    }

    try {
      const idNum = Number(id);

      await despesasBD.update({
        id: idNum,
        descricao,
        valor: parseFloat(valor),
        categoria,
        data,
      });

      Alert.alert("Sucesso", "Despesa atualizada com sucesso!");

      await listar();

      // Limpar campos
      setDescricao("");
      setValor("");
      setCategoria("");
      setData(new Date().toISOString().split('T')[0]);
      setId("");
      setItemSelecionado(null);
    } catch (error) {
      console.log("Erro ao atualizar:", error);
      Alert.alert("Erro", "Erro ao atualizar despesa");
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>💰 Controle de Despesas</Text>
      </View>

      <View style={styles.formulario}>
        <Text style={styles.subtitulo}>
          {id ? "Editar Despesa" : "Nova Despesa"}
        </Text>

        <TextInput
          style={[styles.input, focusDescricao && styles.inputFocado]}
          placeholder="Descrição da despesa"
          onChangeText={setDescricao}
          value={descricao}
          onFocus={() => setFocusDescricao(true)}
          onBlur={() => setFocusDescricao(false)}
        />

        <TextInput
          style={[styles.input, focusValor && styles.inputFocado]}
          placeholder="Valor (R$)"
          keyboardType="numeric"
          onChangeText={setValor}
          value={valor}
          onFocus={() => setFocusValor(true)}
          onBlur={() => setFocusValor(false)}
        />

        <View style={[styles.input, { paddingHorizontal: 0, justifyContent: 'center' }]}>
          <Picker
            selectedValue={categoria}
            onValueChange={setCategoria}
            style={{ height: 50 }}
          >
            <Picker.Item label="Selecionar categoria" value="" />
            {categorias.map(cat => (
              <Picker.Item key={cat} label={cat} value={cat} />
            ))}
          </Picker>
        </View>

        <TextInput
          style={[styles.input, focusData && styles.inputFocado]}
          placeholder="Data (AAAA-MM-DD)"
          onChangeText={setData}
          value={data}
          onFocus={() => setFocusData(true)}
          onBlur={() => setFocusData(false)}
        />

        <View style={styles.botoes}>
          <View style={styles.botao}>
            <Button title="Salvar" onPress={salvar} />
          </View>
          {id && (
            <View style={styles.botao}>
              <Button title="Atualizar" onPress={atualizarDespesa} color="#10b981" />
            </View>
          )}
          <View style={styles.botao}>
            <Button 
              title={mostrarRelatorio ? "Ocultar Relatório" : "Mostrar Relatório"} 
              onPress={() => setMostrarRelatorio(!mostrarRelatorio)}
              color="#8b5cf6"
            />
          </View>
        </View>
      </View>

      {mostrarRelatorio && (
        <View style={styles.relatorio}>
          <Text style={styles.subtitulo}>📊 Relatórios</Text>
          
          <View style={styles.totalGeral}>
            <Text style={styles.totalTexto}>Total Geral</Text>
            <Text style={styles.totalValor}>R$ {relatorios.total.toFixed(2)}</Text>
          </View>

          {relatorios.categorias.length > 0 && (
            <View style={styles.relatorioSecao}>
              <Text style={styles.relatorioTitulo}>Por Categoria:</Text>
              {relatorios.categorias.map((item, index) => (
                <View key={index} style={styles.relatorioItem}>
                  <Text style={styles.relatorioLabel}>{item.categoria}</Text>
                  <Text style={styles.relatorioValor}>R$ {parseFloat(item.total).toFixed(2)}</Text>
                </View>
              ))}
            </View>
          )}

          {relatorios.meses.length > 0 && (
            <View style={styles.relatorioSecao}>
              <Text style={styles.relatorioTitulo}>Por Mês:</Text>
              {relatorios.meses.map((item, index) => (
                <View key={index} style={styles.relatorioItem}>
                  <Text style={styles.relatorioLabel}>{item.mes}</Text>
                  <Text style={styles.relatorioValor}>R$ {parseFloat(item.total).toFixed(2)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      <View style={styles.pesquisaContainer}>
        <TextInput
          style={[styles.input, focusPesquisa && styles.inputFocado]}
          placeholder="Pesquisar despesas..."
          onChangeText={setPesquisa}
          value={pesquisa}
          onFocus={() => setFocusPesquisa(true)}
          onBlur={() => setFocusPesquisa(false)}
        />
      </View>

      <View style={styles.lista}>
        <Text style={styles.subtitulo}>📋 Despesas ({despesas.length})</Text>
        
        {despesas.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Nenhuma despesa encontrada</Text>
            <Text style={styles.emptySubtext}>Comece adicionando sua primeira despesa!</Text>
          </View>
        ) : (
          <FlatList
            data={despesas}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <Despesa
                data={item}
                onDelete={() => remove(item.id)}
                onSelect={() => selecionar(item)}
                selecionado={item.id === itemSelecionado}
              />
            )}
            scrollEnabled={false}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#f8fafc",
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1f2937",
    textAlign: "center",
  },
  formulario: {
    padding: 20,
    backgroundColor: "#f8fafc",
    margin: 16,
    borderRadius: 12,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#374151",
    marginBottom: 16,
  },
  input: {
    height: 54,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#d1d5db",
    paddingHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#ffffff",
  },
  inputFocado: {
    borderColor: "#3b82f6",
    borderWidth: 2,
  },
  botoes: {
    gap: 8,
  },
  botao: {
    marginBottom: 8,
  },
  relatorio: {
    margin: 16,
    padding: 20,
    backgroundColor: "#f3e8ff",
    borderRadius: 12,
  },
  totalGeral: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  totalTexto: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 4,
  },
  totalValor: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ef4444",
  },
  relatorioSecao: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  relatorioTitulo: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#374151",
    marginBottom: 8,
  },
  relatorioItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e7eb",
  },
  relatorioLabel: {
    color: "#6b7280",
    flex: 1,
  },
  relatorioValor: {
    fontWeight: "bold",
    color: "#ef4444",
  },
  pesquisaContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  lista: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9ca3af",
  },
});