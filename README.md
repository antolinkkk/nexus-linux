# nexus-linux
apenas um Linux de teste feito com uma ia chamada chatgpt por uma criança de 11 anos

## NEXUS Linux Desktop

Ambiente desktop web para Android, feito em HTML, CSS e JavaScript, em um único arquivo: `index.html`.

### Como usar

Baixe o arquivo `index.html` e abra no navegador do celular, ou sirva a pasta com qualquer servidor local. Funciona offline para os recursos locais e guarda as configurações no próprio aparelho.

## Configurações 2.0

Reconstrução da seção Configurações inspirada no Windows 11, com visual Liquid Glass:

- Página inicial com perfil, busca com sinônimos e 11 categorias navegáveis.
- Sistema: Tela, Som, Notificações, Energia e bateria, Armazenamento, Multitarefa, Recuperação (backup/restauração), Área de transferência e Informações do sistema.
- Personalização persistente: plano de fundo, temas claro/escuro, cor de destaque, tela de bloqueio, barra de tarefas, menu Iniciar, fontes e efeitos visuais.
- Contas: até 5 usuários locais, foto de perfil, senha ou PIN com hash PBKDF2 e remoção com confirmação, integradas ao login existente.
- Bluetooth, Rede, Aplicativos, Hora e idioma, Jogos, Acessibilidade, Privacidade e segurança e Windows Update com estado real do navegador quando disponível, sem fingir controlar recursos nativos do Android.

Tudo continua em um único arquivo `index.html`, sem bibliotecas externas, com configurações salvas no próprio aparelho (`localStorage`).
