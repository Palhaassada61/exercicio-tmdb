const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';
const TOKEN = 'SUA_TOKEN_AQUI'; // Use o token que você já possui

// Variáveis para guardar os dados e não precisar pedir à API de novo
let filmesOriginais = [];
let listaGeneros = {};

const options = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer ${TOKEN}`
    }
};

// ETAPA 2 e 3: Buscar gêneros e transformar em um objeto de consulta rápida
async function carregarGeneros() {
    try {
        const response = await fetch(`${BASE_URL}/genre/movie/list?language=pt-BR`, options);
        const data = await response.json();
        
        // Transformamos o array em um objeto { id: nome } para facilitar o acesso
        // Ex: { 28: "Ação", 12: "Aventura" }
        data.genres.forEach(genero => {
            listaGeneros[genero.id] = genero.name;
        });
    } catch (err) {
        console.error("Erro ao carregar gêneros", err);
    }
}

// ETAPA 1 e 4: Buscar filmes e relacionar com gêneros
async function iniciarApp() {
    await carregarGeneros(); // Primeiro carregamos os nomes dos gêneros

    try {
        const response = await fetch(`${BASE_URL}/movie/now_playing?language=pt-BR&page=1`, options);
        const data = await response.json();
        
        // Guardamos a lista completa para o filtro usar depois
        filmesOriginais = data.results;
        
        exibirFilmes(filmesOriginais); // Mostra todos inicialmente
    } catch (err) {
        document.getElementById('lista-filmes').innerHTML = "Erro ao carregar filmes.";
    }
}

// ETAPA 7: Função de renderização (atualiza a tela)
function exibirFilmes(lista) {
    const container = document.getElementById('lista-filmes');
    container.innerHTML = ''; // Limpa a tela

    lista.forEach(filme => {
        // ETAPA 3 e 4: Relacionar IDs com nomes de gêneros
        const nomesGeneros = filme.genre_ids
            .map(id => listaGeneros[id])
            .join(', ');

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${IMG_URL}${filme.poster_path}" alt="${filme.title}">
            <div class="generos">${nomesGeneros}</div>
            <h3>${filme.title}</h3>
            <p class="descricao">${filme.overview || "Sem descrição disponível."}</p>
        `;
        container.appendChild(card);
    });
}

// ETAPA 5 e 6: Filtro em tempo real (Título ou Descrição)
document.getElementById('busca').addEventListener('input', (e) => {
    const termoBusca = e.target.value.toLowerCase();

    // Filtramos no front-end usando a lista guardada
    const filmesFiltrados = filmesOriginais.filter(filme => {
        const titulo = filme.title.toLowerCase();
        const descricao = filme.overview.toLowerCase();
        
        return titulo.includes(termoBusca) || descricao.includes(termoBusca);
    });

    exibirFilmes(filmesFiltrados); // Atualiza a tela com o resultado do filtro
});

// Inicia o app
iniciarApp();