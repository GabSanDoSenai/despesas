import { SQLiteProvider } from 'expo-sqlite';
import { IniciarBD } from './databases/iniciarBD';
import { Index } from './inicial';

export default function App() {
  return (
    <SQLiteProvider databaseName="despesas.db" onInit={IniciarBD}>
      <Index />
    </SQLiteProvider>
  );
}