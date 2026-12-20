# Geada

Site de uma pousada que não existe, na serra gaúcha. A paisagem é a primeira tela inteira e, quando você rola, o nome se põe atrás do morro.

![Morro de capim dourado com araucárias no alto e o nome Pousada Geada solto no céu](docs/capa.webp)

Projeto de portfólio. A pousada, os quartos, os preços, as datas ocupadas e os contatos são inventados.

## A ideia

Légua é uma medida antiga das estradas brasileiras: 6.600 metros. A Geada fica a uma légua do asfalto, e a página faz você percorrer essa distância. O nome desce atrás das araucárias, e do mesmo lugar nasce o número que conta os metros.

| Cena | O que acontece |
| --- | --- |
| **Carregamento** | O nome se escreve letra por letra, cresce e abre a paisagem. |
| **Abertura** | Só a foto e o nome. Rolando, ele se põe atrás do morro. |
| **A uma légua do asfalto** | O número corre de 0 a 6.600 m por trás das araucárias. |
| **Quartos** | Araucária, Taipa e Gralha, com quatro fotos cada. Na chegada, a tela segura por cerca de um segundo. |
| **Do lado de fora** | O banco, o deck e as colinas se abrem conforme a página desce. |
| **Escolha as datas** | Calendário, quarto, pessoas e o total, no formato que todo mundo conhece. |

<p align="center">
  <img src="docs/morro.webp" width="49%" alt="O nome Pousada Geada descendo atrás do morro e das araucárias">
  <img src="docs/legua.webp" width="49%" alt="O número 6.600 m atrás das araucárias, com o título A uma légua do asfalto">
  <img src="docs/quartos.webp" width="49%" alt="Sala de madeira do quarto Taipa ao lado da lista de quartos">
  <img src="docs/reserva.webp" width="49%" alt="Calendário com três noites marcadas e o total de R$ 1.260">
</p>

<p align="center">
  <img src="docs/celular-inicio.webp" width="24%" alt="Primeira tela no celular">
  <img src="docs/celular-legua.webp" width="24%" alt="A légua no celular">
  <img src="docs/celular-quartos.webp" width="24%" alt="Fotos e lista de quartos no celular">
  <img src="docs/celular-contato.webp" width="24%" alt="Contato no celular">
</p>

## A reserva

Toque no dia da chegada e depois no da saída. O calendário não deixa atravessar uma noite ocupada, mas aceita sair no dia em que outra pessoa chega. Trocar de quarto confere as datas de novo, e o total muda junto.

É uma demonstração sem servidor. Nada é enviado nem guardado, e tudo some ao recarregar.

## Como rodar

Não tem nada para instalar. Na pasta do projeto, abra um servidor simples:

```bash
python3 -m http.server 8000
```

O site fica em `http://localhost:8000`.

## Tecnologias

- **HTML, CSS e JavaScript** puros, sem biblioteca e sem etapa de build.
- **Rolagem própria**, em `rolagem.js`: um relógio só suaviza a roda do mouse, leva os links até a seção e move as cenas. Parado, ele dorme.
- **AVIF** em dois ou três tamanhos por foto. Cada aparelho baixa só o que precisa.
- **SVG** para a escrita do nome e para o ícone da araucária.

A página fica pronta com cerca de 0,4 MB, e as outras fotos chegam conforme você desce. Quem prefere menos movimento recebe uma versão parada e completa. Dá para usar tudo pelo teclado.

## Estrutura

```
index.html      as seções em ordem
style.css       cores, letra e cada seção
rolagem.js      a cena da légua, a parada nos quartos e a rolagem
pagina.js       carregamento, menu, galerias, calendário e pedido
fontes/         Montserrat e a licença dela
img/            as fotos, já nos tamanhos do site
docs/           as imagens deste README
```

## Créditos

| O quê | De quem | Licença |
| --- | --- | --- |
| Foto do campo (`img/campo-*` e `img/morro-*`) | [Paulo Hopper](https://commons.wikimedia.org/wiki/File:Arauc%C3%A1rias_nos_Campos_de_Cima_da_Serra.jpg), recortada e com cores suavizadas | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br), e as versões daqui seguem a mesma |
| Quartos, casa e lado de fora | [Caroline Badran](https://unsplash.com/@___atmos), com cores suavizadas | [Licença do Unsplash](https://unsplash.com/license) |
| Letra Montserrat | [The Montserrat Project](https://github.com/JulietaUla/Montserrat) | [SIL Open Font](fontes/LICENCA-montserrat.txt) |

Feito por [Enzo Xavier](https://github.com/Enzoxavierrr), na [Vetryn Labs](https://vetrynlabs.com.br).
