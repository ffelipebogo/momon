import { createClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

function loadEnv(name) {
  const text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  const line = text
    .split(/\r?\n/)
    .find((entry) => entry.startsWith(`${name}=`));
  const value = line?.slice(name.length + 1).trim();
  if (!value) {
    throw new Error(`Missing ${name} in .env.local`);
  }
  return value;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function signUp(client, email) {
  const password = randomBytes(24).toString("base64url");
  const { data, error } = await client.auth.signUp({ email, password });
  if (error) {
    throw new Error(`Cadastro falhou: ${error.message}`);
  }
  if (!data.session || !data.user) {
    throw new Error(
      "O cadastro não devolveu sessão. A confirmação de e-mail está ligada e impede o teste com duas contas. Desligue-a só no projeto de desenvolvimento, ou confirme os dois usuários no painel, e rode de novo.",
    );
  }
  return { id: data.user.id, email, password };
}

async function main() {
  const url = loadEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = loadEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const stamp = randomUUID();
  const accountA = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const accountB = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
  const userA = await signUp(accountA, `momon.isolation.a.${stamp}@gmail.com`);
  const userB = await signUp(accountB, `momon.isolation.b.${stamp}@gmail.com`);

  const { data: profileA, error: profileError } = await accountA
    .from("profiles")
    .select("id")
    .eq("id", userA.id)
    .maybeSingle();
  assert(!profileError, `Perfil da conta A: ${profileError?.message}`);
  assert(profileA?.id === userA.id, "A conta A não recebeu perfil automático.");

  const { data: foreignProfile } = await accountB
    .from("profiles")
    .select("id")
    .eq("id", userA.id)
    .maybeSingle();
  assert(foreignProfile == null, "A conta B leu o perfil da conta A.");

  const { data: weight, error: weightError } = await accountA
    .from("weight_records")
    .insert({ weight_kg: 80.5 })
    .select("id")
    .single();
  assert(!weightError && weight?.id, `Registro de peso: ${weightError?.message}`);

  const { data: seenWeight, error: seenWeightError } = await accountB
    .from("weight_records")
    .select("id")
    .eq("id", weight.id);
  assert(!seenWeightError, `Leitura cruzada: ${seenWeightError?.message}`);
  assert((seenWeight ?? []).length === 0, "A conta B leu o peso da conta A.");

  const { data: editedWeight, error: editError } = await accountB
    .from("weight_records")
    .update({ weight_kg: 50 })
    .eq("id", weight.id)
    .select("id");
  assert(!editError, `Alteração cruzada: ${editError?.message}`);
  assert((editedWeight ?? []).length === 0, "A conta B alterou o peso da conta A.");

  const { data: removedWeight, error: removeError } = await accountB
    .from("weight_records")
    .delete()
    .eq("id", weight.id)
    .select("id");
  assert(!removeError, `Exclusão cruzada: ${removeError?.message}`);
  assert((removedWeight ?? []).length === 0, "A conta B excluiu o peso da conta A.");

  const { error: spoofError } = await accountB
    .from("weight_records")
    .insert({ user_id: userA.id, weight_kg: 70 });
  assert(spoofError, "A conta B gravou um peso com o id da conta A.");

  const { data: medication, error: medicationError } = await accountA
    .from("medications")
    .insert({ name: "Registro de teste" })
    .select("id")
    .single();
  assert(
    !medicationError && medication?.id,
    `Medicamento: ${medicationError?.message}`,
  );

  const { error: linkedError } = await accountB.from("applications").insert({
    medication_id: medication.id,
    applied_at: new Date().toISOString(),
  });
  assert(
    linkedError,
    "A conta B associou uma aplicação ao medicamento da conta A.",
  );

  const { error: cleanupWeight } = await accountA
    .from("weight_records")
    .delete()
    .eq("id", weight.id);
  const { error: cleanupMedication } = await accountA
    .from("medications")
    .delete()
    .eq("id", medication.id);
  assert(!cleanupWeight && !cleanupMedication, "A limpeza dos registros falhou.");

  console.log("Isolamento ok.");
  console.log(`Contas de teste criadas: ${userA.email} e ${userB.email}.`);
  console.log("Os registros foram apagados. As contas continuam no Auth.");
  } finally {
    accountA.realtime.disconnect();
    accountB.realtime.disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Falha no teste.");
  setTimeout(() => process.exit(1), 250);
});
