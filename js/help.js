const Help = {
    TIPS: {
        home: {
            title: 'Treinos (inicio)',
            items: [
                'Toque num treino para comecar a treinar.',
                'O bloco de ofensiva mostra quantos dias voce treinou na semana.',
                'O mapa corporal destaca os musculos treinados nos ultimos 7 dias.',
                'Compartilhar, Importar e Novo ajudam a montar seus treinos.',
                'Se ha um treino em andamento, o banner no topo leva de volta a ele.',
                'O botao de lua/sol alterna o tema claro e escuro.'
            ]
        },
        saved: {
            title: 'Treinos Salvos',
            items: [
                'Salve conjuntos de treinos (ex.: Treino A ao D) para reutilizar.',
                'Toque num card para ver os treinos, exercicios e series de cada um.',
                'Usar torna o conjunto o programa ativo do app.',
                'O conjunto ativo aparece destacado e ganha um atalho na tela inicial.',
                'Cada card tem opcoes de editar, duplicar e excluir.'
            ]
        },
        timer: {
            title: 'Timer',
            items: [
                'Escolha um tempo e toque em Iniciar para a contagem regressiva.',
                'Reiniciar volta ao tempo escolhido; Zerar limpa a contagem.',
                'Durante o descanso de um treino, o timer e acionado automaticamente.',
                'Ao terminar, o app avisa com som e vibracao.'
            ]
        },
        stats: {
            title: 'Estatisticas',
            items: [
                'KPIs: total de treinos, no mes, na semana, recordes e musculo favorito.',
                'Toque em Meta no card de ofensiva para definir sua meta semanal.',
                'O calendario marca os dias treinados no mes.',
                'Treinos por semana mostra as ultimas 12 semanas.',
                'Progressao de carga mostra a evolucao de cada exercicio.',
                'Calorias sao estimativas pelo volume (peso x repeticoes).'
            ]
        },
        history: {
            title: 'Historico',
            items: [
                'Treinos finalizados ficam agrupados por data, do mais recente.',
                'Filtre por treino com o seletor do topo.',
                'Restaurar traz um treino de volta; Copiar duplica ele.',
                'O lapis edita a data do treino.',
                'Recordes (PR) aparecem ao lado de cada exercicio.',
                'Limpar apaga os treinos do filtro atual.'
            ]
        },
        bodymap: {
            title: 'Mapa corporal',
            items: [
                'Musculos em destaque foram treinados nos ultimos 7 dias.',
                'Cada treino atualiza o mapa automaticamente.',
                'Use M/F para trocar entre corpo masculino e feminino.',
                'Cinza significa que o musculo nao foi treinado na semana.'
            ]
        },
        workouts: {
            title: 'Seus Treinos',
            items: [
                'Toque num card para iniciar o treino.',
                'O lapis edita nome, subtitulo, exercicios e series.',
                'Compartilhar gera um link para exportar seus treinos.',
                'Importar aceita texto colado ou foto de uma planilha (OCR).',
                'Novo cria um treino em branco.'
            ]
        },
        kpis: {
            title: 'Visao geral',
            items: [
                'Total, mes e semana contam seus treinos finalizados.',
                'Recordes no mes conta os PRs quebrados em cada exercicio.',
                'Musculo favorito e o mais treinado nos ultimos 30 dias.',
                'Kcal e uma estimativa pelo volume treinado.',
                'Os numeros atualizam apos cada treino finalizado.'
            ]
        },
        filters: {
            title: 'Filtros do historico',
            items: [
                'Selecione um treino para ver somente ele no historico.',
                'Com Todos os treinos voce ve a lista completa.',
                'O botao Limpar so aparece quando ha filtro ativo.',
                'Limpar apaga apenas os treinos do filtro atual.'
            ]
        }
    },

    init() {
        document.querySelectorAll('[data-help]').forEach(btn => {
            btn.addEventListener('click', () => this.show(btn.dataset.help));
        });
        document.getElementById('btn-close-help').addEventListener('click', () => this.hide());
        document.getElementById('help-modal').addEventListener('click', (e) => {
            if (e.target.id === 'help-modal') this.hide();
        });
    },

    show(key) {
        const tip = this.TIPS[key];
        if (!tip) return;
        document.getElementById('help-title').textContent = tip.title;
        document.getElementById('help-items').innerHTML =
            tip.items.map(t => `<li>${this.escapeHtml(t)}</li>`).join('');
        document.getElementById('help-modal').classList.add('active');
    },

    hide() {
        document.getElementById('help-modal').classList.remove('active');
    },

    escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
};
