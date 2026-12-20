import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { SQLiteProvider } from 'expo-sqlite';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/ui/theme';

import { useDatabase } from './db';
import migrations from './migrations/migrations';

const DATABASE_NAME = 'cookbook.db';

/** Opens the database, runs pending migrations, and only then renders the app. */
export function DatabaseGate({ children }: { children: ReactNode }) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} options={{ enableChangeListener: true }}>
      <MigrationGate>{children}</MigrationGate>
    </SQLiteProvider>
  );
}

function MigrationGate({ children }: { children: ReactNode }) {
  const { success, error } = useMigrations(useDatabase(), migrations);
  if (error) return <DatabaseError message={error.message} />;
  if (!success) return null;
  return children;
}

function DatabaseError({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Database error: {message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background },
  text: { color: colors.red, fontSize: 16, fontFamily: fonts.regular },
});
