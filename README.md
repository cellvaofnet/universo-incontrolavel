# Universo Incontrolável — jogo no servidor próprio (Render)

Igual aos apps Oliveira Connect Family e Ponto Fácil SAI: serviço gratuito
dele no Render, sem faixa do Muse, sem cadastro.

- Endereço: https://universo-incontrolavel.onrender.com/
- Baixar o aplicativo: https://universo-incontrolavel.onrender.com/baixar
  (APK em `public/downloads/universo-incontrolavel.apk`, ícone Luna+Sirius,
  abre esse endereço em tela cheia; projeto Android em
  `~/workspace/universo-incontrolavel-android/`, mesma keystore guardada.)
- Jogo: `public/index.html` (+ assets) — Estudos/Jogar, níveis, salas em
  rede até 4 pela API `/api/rooms` do `server.js` (foto/nome só dentro da
  sala, apagados ao sair; sala expira em 6h). Compartilhar/Teste só na
  versão de Oliver.
- Publicar: repositório GitHub `cellvaofnet/universo-incontrolavel` +
  serviço web gratuito no Render (render.yaml), sem cartão.
- O artefato do Muse continua existindo como cópia; o endereço oficial
  para jogar/baixar passa a ser este, sem a faixa “Cadastre-se”.
- Dentro do aplicativo/jogo NÃO aparece botão Baixar (ordem de Oliver):
  a pessoa recebe o link /baixar, baixa, instala e começa a jogar direto.
  Primeira tela só Estudos/Jogar e o resto aprovado.
- 01/01/2027: Compartilhar só Oliver ao lado do sininho, compartilhando
  somente /baixar (ponte nativa AndroidShare no APK). APK convidado v1.2
  (versionCode 3) em /baixar; APK do Oliver v1.3-oliver (versionCode 4,
  abre ?oliver=1) entregue direto a ele, nunca no /baixar público.
  Próxima atualização: versionCode acima de 4 nos dois.
