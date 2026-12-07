BRAVE ISEKAI — 5 NOVOS AVATARES (OPCOES, NAO SUBSTITUEM OS ANTIGOS)
==================================================================

O QUE FALTA SUBIR
-----------------
So as 5 imagens .webp abaixo. O codigo e a documentacao JA ESTAO na branch
art/avatar-opcoes-5 (commit 35176432642d7e710f889a8641c53f189530215c).
Falta apenas estes arquivos binarios, que nao passam pelo conector do GitHub.

COMO SUBIR (github.com)
-----------------------
1. Abra o repositorio mirogit-dev/braveisekai-rpg e troque para a branch
   art/avatar-opcoes-5.
2. Entre na pasta public/art/ e clique em "Add file" > "Upload files".
3. Envie os 5 arquivos deste pacote (nao precisa enviar este README).
4. Mensagem do commit (copiar exatamente):
   Add 5 new avatar options (F02, N02, M03, F03, N03)

ARQUIVOS NESTE PACOTE
---------------------
- IMG_AVATAR_GALLERY_F02.webp — aventureira jovem (remake da F01)
- IMG_AVATAR_GALLERY_N02.webp — andarilho jovem (remake da N01)
- IMG_AVATAR_GALLERY_M03.webp — aventureiro jovem negro
- IMG_AVATAR_GALLERY_F03.webp — aventureira jovem negra
- IMG_AVATAR_GALLERY_N03.webp — andarilho jovem negro
Todos: 768x1024 (3:4), WebP, qualidade 80%.
Os antigos M01/F01/N01 nao sao tocados. A troca de avatar (funcao futura,
a cargo do Claude) deve ler a documentacao no repo: GDD, CHANGELOG,
GDD_GAPS.md, LOG_images.txt e o log de desenvolvimento — la estao os IDs,
os arquivos em public/art/ e o registro em ART_READY + art-slots.

DEPOIS DO UPLOAD
----------------
Confira se os 5 arquivos aparecem em public/art/ na branch
art/avatar-opcoes-5. Depois e so abrir o PR para a main e fazer o merge
(ou avisar a Lume, que abre o PR e faz o merge).
A M02 (remake do heroi jovem, sem barba) vai separada, depois que estas
5 estiverem na main.
