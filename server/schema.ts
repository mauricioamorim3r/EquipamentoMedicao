import * as pgSchema from "../shared/schema";
import * as sqliteSchema from "../shared/schema.sqlite.ts";

function isSqliteEnabled(): boolean {
  if (process.env.DB_DIALECT?.toLowerCase() === "sqlite") return true;
  if (process.env.DATABASE_URL?.toLowerCase().startsWith("sqlite:")) return true;
  if (process.env.DATABASE_URL?.toLowerCase().startsWith("file:")) return true;
  return false;
}

export const usingSqlite = isSqliteEnabled();

// Export a single schema object that matches the selected dialect.
// NOTE: Types (User, InsertUser, etc.) should continue to come from @shared/schema.
export const schema = (usingSqlite ? sqliteSchema : pgSchema) as unknown as Record<string, unknown>;

// Export commonly used tables as named exports for convenience.
export const {
  users,
  polos,
  campos,
  instalacoes,
  equipamentos,
  pontosMedicao,
  planoCalibracoes,
  certificadosCalibração,
  execucaoCalibracoes,
  historicoCalibracoes,
  calendarioCalibracoes,
  cadastroPocos,
  testesPocos,
  placasOrificio,
  trechosRetos,
  medidoresPrimarios,
  gestaoCilindros,
  analisesFisicoQuimicasGenerica,
  analisesCromatografia,
  analisesPvt,
  planoColetas,
  analisesQuimicas,
  valvulas,
  controleIncertezas,
  incertezaLimites,
  sistemaNotificacoes,
  lacresFisicos,
  lacresEletronicos,
  controleLacres,
} = schema as any;
