import { db } from "../db";
import { polos, campos, instalacoes, equipamentos } from "../schema";

async function main() {
  console.log("🔍 DB check (read-only)");

  // Small sanity checks. Keep it light and safe.
  const [polo] = await db.select({ id: polos.id }).from(polos).limit(1);
  const [campo] = await db.select({ id: campos.id }).from(campos).limit(1);
  const [instalacao] = await db.select({ id: instalacoes.id }).from(instalacoes).limit(1);
  const [equipamento] = await db.select({ id: equipamentos.id }).from(equipamentos).limit(1);

  console.log("✅ Connected");
  console.log("- polos: ", polo ? "has data" : "empty");
  console.log("- campos: ", campo ? "has data" : "empty");
  console.log("- instalacoes: ", instalacao ? "has data" : "empty");
  console.log("- equipamentos: ", equipamento ? "has data" : "empty");
}

main().catch((err) => {
  console.error("❌ DB check failed:", err);
  process.exit(1);
});
