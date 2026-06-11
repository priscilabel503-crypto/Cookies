/*
====================================================
SISTEMA DE LOGIN COM COOKIES - DOCES SONHOS
====================================================
Este arquivo controla:
1. Criação de cookies
2. Leitura de cookies
3. Exclusão de cookies
4. Login do usuário
5. Logout do usuário
6. Verificação automática de login
====================================================
*/

// -------------------------------------------------
// FUNÇÃO: setCookie
// Cria ou atualiza um cookie.
// Parâmetros:
// - nome: nome do cookie
// - valor: valor armazenado
// - dias: quantidade de dias até expirar
// -------------------------------------------------
 com nome, valor e número de dias até expirar
function setCookie(nome, valor, dias) {
    const data = new Date();
    data.setTime(data.getTime() + (dias * 24 * 60 * 60 * 1000));
    const expires = "expires=" + data.toUTCString();
    // path=/ torna o cookie acessível para todo o site
    document.cookie = nome + "=" + encodeURIComponent(valor) + ";" + expires + ";path=/";
}

// Lê um cookie pelo nome. Retorna string vazia se não existir.
function getCookie(nome) {
    const nomeEq = nome + "=";
    const partes = document.cookie.split(';');
    for (let i = 0; i < partes.length; i++) {
        let c = partes[i].trim();
        if (c.indexOf(nomeEq) === 0) {
            return decodeURIComponent(c.substring(nomeEq.length));
        }
    }
    return "";
}

// Remove um cookie definindo sua expiração para data passada
function eraseCookie(nome) {
    setCookie(nome, "", -1);
}

// Mostra a área do dashboard quando usuário estiver logado
// Redireciona para a página de boas-vindas (welcome.html)
function redirectToWelcome() {
    // Após chamar, welcome.html lerá o cookie 'usuario' e exibirá a frase.
    window.location.href = 'welcome.html';
}

// Mostra o formulário de login
function mostrarLogin() {
    // Mostrar somente o formulário de login (não existe mais o painel dashboard aqui)
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.classList.remove('hidden');
    const registerForm = document.getElementById('register-form');
    if (registerForm) registerForm.classList.add('hidden');
    const senhaEl = document.getElementById('senha');
    if (senhaEl) senhaEl.value = '';
}

// Mostra o formulário de registro
function mostrarRegistro() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
    document.getElementById('mensagem-reg').textContent = '';
}

// Volta para o login a partir do registro
function voltarParaLogin() {
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
}

// Recupera o objeto de usuários armazenado em um cookie chamado 'usuarios'
// Retorna um objeto (mapa username -> password). Usamos JSON codificado para
// guardar múltiplas contas dentro do cookie.
function getUsers() {
    const raw = getCookie('usuarios');
    if (!raw) return {};
    try {
        return JSON.parse(raw);
    } catch (e) {
        // Se o cookie estiver corrompido, retornar objeto vazio
        return {};
    }
}

// Salva o mapa de usuários no cookie 'usuarios' com expiração longa (10 anos)
function saveUsers(users) {
    try {
        const json = JSON.stringify(users);
        // Usamos setCookie para salvar com expiração longa
        setCookie('usuarios', json, 3650);
    } catch (e) {
        console.error('Erro ao salvar usuários em cookie', e);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const usuarioSalvo = getCookie('usuario');

    // Se o cookie existe, redireciona automaticamente para a página de boas-vindas
    if (usuarioSalvo) {
        redirectToWelcome();
    } else {
        mostrarLogin();
    }

    // Handler do envio do formulário de login
    document.getElementById('btn-login').addEventListener('click', function (e) {
        e.preventDefault();
        const usuario = document.getElementById('usuario').value.trim();
        const senha = document.getElementById('senha').value.trim();

        // Aqui, por simplicidade, aceitamos qualquer usuário e senha não vazios.
        // Validar campos básicos
        if (usuario === '' || senha === '') {
            document.getElementById('mensagem').textContent = 'Preencha usuário e senha.';
            return;
        }

        // Verificar existência do usuário e senha no localStorage
        const users = getUsers();
        if (!users.hasOwnProperty(usuario)) {
            // Usuário não existe
            document.getElementById('mensagem').textContent = 'Conta não existe. Crie uma conta.';
            return;
        }

        if (users[usuario] !== senha) {
            document.getElementById('mensagem').textContent = 'Senha incorreta.';
            return;
        }

        // Login bem-sucedido: salva cookie com expiração longa (praticamente indefinida)
        const dias = 3650; // 10 anos
        setCookie('usuario', usuario, dias);
        document.getElementById('mensagem').textContent = '';
        redirectToWelcome();
    });

    // Não há botão de logout nesta página (logout está em welcome.html).
    // Se existir um botão com id 'btn-logout' (caso futuro), protegemos o acesso:
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', function () {
            eraseCookie('usuario');
            mostrarLogin();
        });
    }

    // Mostrar formulário de registro
    document.getElementById('btn-show-register').addEventListener('click', function () {
        mostrarRegistro();
    });

    // Voltar do registro para o login
    document.getElementById('btn-back').addEventListener('click', function (e) {
        e.preventDefault();
        voltarParaLogin();
    });

    // Criar conta
    document.getElementById('btn-create-account').addEventListener('click', function (e) {
        e.preventDefault();
        const usuario = document.getElementById('usuario-reg').value.trim();
        const senha = document.getElementById('senha-reg').value.trim();
        const senhaConf = document.getElementById('senha-conf').value.trim();

        if (usuario === '' || senha === '' || senhaConf === '') {
            document.getElementById('mensagem-reg').textContent = 'Preencha todos os campos.';
            return;
        }

        if (senha !== senhaConf) {
            document.getElementById('mensagem-reg').textContent = 'As senhas não conferem.';
            return;
        }

        const users = getUsers();
        if (users.hasOwnProperty(usuario)) {
            document.getElementById('mensagem-reg').textContent = 'Usuário já existe. Escolha outro.';
            return;
        }

        // Salva novo usuário no localStorage
        users[usuario] = senha;
        saveUsers(users);

        // Após criar conta, salva cookie com expiração longa (praticamente indefinida)
        const dias = 3650; // 10 anos
        setCookie('usuario', usuario, dias);
        document.getElementById('mensagem-reg').textContent = '';
        redirectToWelcome();
    });
});
