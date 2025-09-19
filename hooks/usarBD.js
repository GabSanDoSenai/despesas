import { useSQLiteContext } from "expo-sqlite";

export function usarBD() {
  const bd = useSQLiteContext();

  async function create(dados) {
    const regras = await bd.prepareAsync(
      "INSERT INTO despesas (descricao, valor, categoria, data) VALUES ($descricao, $valor, $categoria, $data)"
    );

    try {
      const result = await regras.executeAsync({
        $descricao: dados.descricao,
        $valor: dados.valor,
        $categoria: dados.categoria,
        $data: dados.data,
      });

      const idDespesa = result.lastInsertRowId.toLocaleString();
      return { idDespesa };
    } catch (error) {
      throw error;
    } finally {
      await regras.finalizeAsync();
    }
  }

  async function remove(id) {
    try {
      await bd.execAsync("DELETE FROM despesas WHERE id = " + id);
    } catch (error) {
      throw error;
    }
  }

  async function read(filtro) {
    try {
      const consulta = "SELECT * FROM despesas WHERE descricao LIKE ? OR categoria LIKE ? ORDER BY data DESC";
      const resposta = await bd.getAllAsync(consulta, `%${filtro}%`, `%${filtro}%`);
      return resposta;
    } catch (error) {
      throw error;
    }
  }

  async function update(dados) {
    try {
      await bd.execAsync(
        "UPDATE despesas SET descricao = $descricao, valor = $valor, categoria = $categoria, data = $data WHERE id = $id",
        {
          $id: dados.id,
          $descricao: dados.descricao,
          $valor: dados.valor,
          $categoria: dados.categoria,
          $data: dados.data,
        }
      );
    } catch (error) {
      throw error;
    }
  }

  // Relatórios com SQL agregado
  async function getRelatorioCategoria() {
    try {
      const consulta = "SELECT categoria, SUM(valor) as total FROM despesas GROUP BY categoria ORDER BY total DESC";
      const resposta = await bd.getAllAsync(consulta);
      return resposta;
    } catch (error) {
      throw error;
    }
  }

  async function getRelatorioMes() {
    try {
      const consulta = `
        SELECT 
          substr(data, 1, 7) as mes, 
          SUM(valor) as total 
        FROM despesas 
        GROUP BY substr(data, 1, 7) 
        ORDER BY mes DESC
      `;
      const resposta = await bd.getAllAsync(consulta);
      return resposta;
    } catch (error) {
      throw error;
    }
  }

  async function getTotal() {
    try {
      const consulta = "SELECT SUM(valor) as total FROM despesas";
      const resposta = await bd.getFirstAsync(consulta);
      return resposta?.total || 0;
    } catch (error) {
      throw error;
    }
  }

  return { create, read, remove, update, getRelatorioCategoria, getRelatorioMes, getTotal };
}
