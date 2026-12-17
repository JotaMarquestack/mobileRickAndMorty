# Rick and Morty Mobile

Aplicação móvel híbrida individual para consulta de personagens e episódios da série **Rick and Morty**, desenvolvida com Ionic, Angular e Capacitor. Os dados são obtidos em tempo de execução pela API pública oficial; o projeto não utiliza listas locais ou respostas simuladas.

## Identificação

- **Aluno:** João Fernando Marques Maciel Vieira
- **Matrícula:** 01859855
- **Repositório:** `mobileRickAndMorty`

## Funcionalidades

### Personagens

- Consulta de personagens diretamente em `GET /character`.
- Exibição de imagem, nome, status, espécie, gênero, origem e localização atual.
- Filtros pela API por nome, status, espécie e gênero.
- Carregamento de páginas seguintes usando o número de páginas e o campo `info.next` retornados pela API.
- Estados de carregamento, busca sem resultados e falha de comunicação.

### Episódios

- Consulta de episódios diretamente em `GET /episode`.
- Exibição do nome, código (por exemplo, `S01E01`), temporada, número do episódio, data de exibição e quantidade de personagens relacionados.
- Filtros pela API por nome e código do episódio.
- Paginação conforme os metadados da resposta.
- Estados de carregamento, busca sem resultados e falha de comunicação.

### Navegação e ambiente móvel

- Navegação entre Personagens e Episódios.
- Interface responsiva para telas menores e maiores.
- Configuração do Capacitor para empacotamento Android.
- Execução também em navegador para facilitar a validação.

## Tecnologias e versões

| Tecnologia | Versão utilizada |
| --- | --- |
| Node.js | 22.16.0 |
| npm | 10.9.2 ou superior |
| Angular | 21.2.27 |
| Ionic Framework / Ionic Angular | 9.1.0 |
| TypeScript | 5.9.x |
| RxJS | 7.8.x |
| Capacitor | 8.x |
| ionicons | 8.x |

As versões exatas das dependências estão registradas no `package.json` e no `package-lock.json`. O gerenciador de pacotes utilizado é o npm.

## Requisitos de ambiente

### Para executar no navegador

- Windows 10/11, macOS ou distribuição Linux atualizada.
- Node.js 22.12 ou superior na linha 22.x, com npm 10 ou superior.
- Git.
- Acesso à internet para instalar as dependências e consultar a Rick and Morty API.
- Navegador atualizado (Chrome, Firefox, Edge ou Safari).

### Para compilar e executar no Android

Além dos requisitos anteriores:

- Android Studio 2025.2.1 ou superior.
- Android SDK instalado pelo SDK Manager do Android Studio, com uma plataforma Android API 24 ou superior.
- Emulador Android configurado no Device Manager ou dispositivo físico com depuração USB habilitada.
- O JDK compatível é disponibilizado/gerenciado pela instalação atual do Android Studio.

O Capacitor 8 também permite alvo iOS, mas a compilação iOS exige macOS e Xcode 26 ou superior. As instruções abaixo detalham o alvo Android.

## Como obter o código e instalar as dependências

Abra um terminal e execute:

```bash
git clone https://github.com/JotaMarquestack/mobileRickAndMorty.git
cd mobileRickAndMorty
npm ci
```

O endereço acima corresponde à conta GitHub do aluno e ao nome de repositório solicitado na atividade. O comando `npm ci` instala as versões exatas registradas no `package-lock.json`, garantindo uma instalação reproduzível.

## Executar no navegador

Com as dependências instaladas, execute:

```bash
npm start
```

Abra `http://localhost:4200` no navegador. Para encerrar o servidor, pressione `Ctrl + C` no terminal.

## Compilar para produção

Execute:

```bash
npm run build
```

A compilação de produção é gerada no diretório `www/browser`, configurado como diretório web do Capacitor. O workflow do GitHub Actions também executa `npm install` e `npm run build` em cada envio para a branch principal.

## Preparar e executar no Android

Faça esta etapa uma única vez por cópia local do projeto, depois de instalar o Android Studio e o SDK:

```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

O comando `npx cap open android` abre o projeto nativo no Android Studio. Aguarde a sincronização do Gradle e selecione um emulador ou dispositivo conectado para executar pelo botão **Run** do Android Studio.

Depois da primeira configuração, sempre que houver alterações no código web, atualize o pacote nativo com:

```bash
npm run build:mobile
```

Em seguida, execute novamente pelo Android Studio. O projeto nativo `android/` é gerado localmente pelo Capacitor e não precisa ser versionado neste repositório.

## API externa e conexão com a internet

A aplicação utiliza a **Rick and Morty API**, sem backend próprio:

- Site oficial: https://rickandmortyapi.com/
- Documentação: https://rickandmortyapi.com/documentation
- Personagens: https://rickandmortyapi.com/api/character
- Episódios: https://rickandmortyapi.com/api/episode

As requisições HTTP são feitas pelo `HttpClient` do Angular e as respostas são tratadas como JSON. A paginação utiliza os metadados `info.pages` e `info.next` enviados pela API. A conexão com a internet é obrigatória para consultar ou atualizar os dados. Sem conexão, a interface apresenta uma mensagem de erro e permite tentar novamente.

## Estrutura principal

```text
mobileRickAndMorty/
├── .github/workflows/build.yml
├── .gitignore
├── .nvmrc
├── LICENSE
├── README.md
├── angular.json
├── capacitor.config.ts
├── package-lock.json
├── package.json
├── public/
├── tsconfig.json
├── tsconfig.app.json
└── src/
    ├── index.html
    ├── main.ts
    ├── global.scss
    └── app/
        ├── app.component.ts
        ├── app.routes.ts
        ├── services/
        │   └── rick-and-morty-api.service.ts
        └── pages/
            ├── characters/
            │   └── characters.page.ts
            └── episodes/
                └── episodes.page.ts
```

## Validação automática

O repositório possui uma rotina GitHub Actions em `.github/workflows/build.yml`, que instala as dependências com `npm ci` e executa a compilação Angular em ambiente Linux com Node.js 22.16.0. Consulte a aba **Actions** do GitHub para ver o resultado de cada execução.

## Licença

Este projeto está distribuído sob a licença MIT. Consulte o arquivo `LICENSE` na raiz do repositório.
