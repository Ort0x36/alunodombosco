// Decisões do Wendel aplicadas como padrão (01/12/2026, sistema/ux/AUDITORIA.md, seção 6).
// Para voltar atrás: troque a chave para false e gere o portal de novo (python3 assets-src/build.py).
window.DECISOES = {
  alunoSoDele: true,  // 7: o "Precisa de você" do aluno só com o que é dele (provas e avisos para alunos); reunião de pais, rematrícula e eventos para famílias ficam com o responsável
  familiaSair: true   // 8: no menu, "Trocar de perfil" vira "Sair" (encerra a sessão e volta ao login)
};
