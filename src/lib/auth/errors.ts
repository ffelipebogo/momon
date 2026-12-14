export function authErrorMessage(message: string) {
  const text = message.toLowerCase();

  if (text.includes("invalid login") || text.includes("invalid credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (text.includes("already registered") || text.includes("already been registered")) {
    return "Já existe uma conta com este e-mail.";
  }
  if (text.includes("email not confirmed")) {
    return "Confirme o e-mail antes de entrar.";
  }
  if (text.includes("rate limit")) {
    return "Muitos envios agora. Tente de novo em alguns minutos.";
  }
  if (text.includes("password")) {
    return "A senha não foi aceita. Use pelo menos 8 caracteres.";
  }
  if (text.includes("expired") || text.includes("invalid")) {
    return "Este link não vale mais. Peça outro.";
  }

  return "Não foi possível concluir. Tente de novo.";
}
